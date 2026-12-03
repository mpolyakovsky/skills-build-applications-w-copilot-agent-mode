import { Activity, Team, User, Workout } from '../models/index.js';

const objectIdPattern = /^[a-f\d]{24}$/i;

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return input !== null && typeof input === 'object' && !Array.isArray(input);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) {
    throw badRequest('Activity data is required');
  }

  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string' || !objectIdPattern.test(userId) ||
    typeof teamId !== 'string' || !objectIdPattern.test(teamId) ||
    typeof type !== 'string' || type.trim().length === 0 ||
    typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0
  ) {
    throw badRequest('Activity requires valid userId, teamId, type, and positive minutes');
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) {
    throw badRequest('Activity user and team must exist');
  }

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) {
    throw badRequest('Team data is required');
  }

  const { name, mascot } = input;
  const members = input.members ?? [];
  if (
    typeof name !== 'string' || name.trim().length === 0 ||
    typeof mascot !== 'string' || mascot.trim().length === 0 ||
    !Array.isArray(members) ||
    !members.every((member): member is string => typeof member === 'string' && objectIdPattern.test(member))
  ) {
    throw badRequest('Team requires a name, mascot, and valid member IDs');
  }

  const memberIds = [...new Set(members.map((member) => member.toLowerCase()))];
  if (memberIds.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: memberIds } });
    if (existingMembers !== memberIds.length) {
      throw badRequest('All team members must exist');
    }
  }

  return Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberIds,
  });
}

export async function getLeaderboard() {
  const teams = await Team.aggregate<{ teamName: string; totalPoints: number }>([
    {
      $lookup: {
        from: Activity.collection.name,
        localField: '_id',
        foreignField: 'team',
        as: 'activities',
      },
    },
    {
      $project: {
        _id: 0,
        teamName: '$name',
        totalPoints: { $sum: '$activities.points' },
      },
    },
    { $sort: { totalPoints: -1, teamName: 1 } },
  ]);

  return teams.map(({ teamName, totalPoints }, index) => ({
    teamName,
    totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const [activities, workouts] = await Promise.all([
    Activity.find({ user: user._id }).sort({ occurredAt: -1, _id: -1 }).limit(10).lean(),
    Workout.find().lean(),
  ]);
  const focusForActivity = (type: string) => {
    const normalized = type.trim().toLowerCase();
    if (['run', 'running', 'cycle', 'cycling', 'bike', 'biking', 'swim', 'swimming', 'cardio', 'endurance'].includes(normalized)) {
      return 'endurance';
    }
    if (['strength', 'weights', 'weightlifting', 'resistance'].includes(normalized)) {
      return 'strength';
    }
    return normalized;
  };
  const activityFocusCounts = new Map<string, number>();
  for (const activity of activities) {
    const focus = focusForActivity(activity.type);
    activityFocusCounts.set(focus, (activityFocusCounts.get(focus) ?? 0) + 1);
  }
  const goalFocus = user.fitnessGoal.trim().toLowerCase();

  return workouts
    .map((workout) => {
      const focus = workout.focus.trim().toLowerCase();
      const activityCount = activityFocusCounts.get(focus) ?? 0;
      return {
        ...workout,
        reason: activityCount > 0
          ? `Recommended based on your ${activities.find((activity) => focusForActivity(activity.type) === focus)?.type} activity.`
          : focus === goalFocus
            ? `Recommended for your ${user.fitnessGoal} fitness goal.`
            : 'Explore this workout for variety.',
        score: activityCount * 2 + Number(focus === goalFocus),
      };
    })
    .sort((first, second) => second.score - first.score || first.title.localeCompare(second.title))
    .map(({ score: _score, ...suggestion }) => suggestion);
}

export { User };
