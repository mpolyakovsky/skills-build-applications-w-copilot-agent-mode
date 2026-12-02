import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw badRequest('Activity must be an object');
  const { userId, teamId, type, minutes } = input;
  if (!isObjectId(userId) || !isObjectId(teamId)) throw badRequest('Valid userId and teamId are required');
  if (typeof type !== 'string' || type.trim() === '') throw badRequest('Activity type is required');
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw badRequest('Minutes must be a positive number');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).select('_id').lean(),
    Team.findById(teamId).select('_id').lean(),
  ]);
  if (!user || !team) throw badRequest('The specified user and team must exist');

  return Activity.create({
    user: user._id,
    team: team._id,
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
  if (!isRecord(input)) throw badRequest('Team must be an object');
  const { name, mascot } = input;
  if (typeof name !== 'string' || name.trim() === '') throw badRequest('Team name is required');
  if (typeof mascot !== 'string' || mascot.trim() === '') throw badRequest('Team mascot is required');

  const rawMembers = input.members ?? [];
  if (!Array.isArray(rawMembers) || !rawMembers.every(isObjectId)) {
    throw badRequest('Team members must be valid user IDs');
  }
  const members = [...new Set(rawMembers)];
  if (members.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: members } });
    if (existingMembers !== members.length) throw badRequest('All team members must exist');
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({ teamName: team.name, totalPoints: totalsByTeam.get(team._id.toString()) ?? 0 }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.toLowerCase() }).lean();
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(10).lean();
  const goal = user.fitnessGoal.toLowerCase();
  const activityFocus = recentActivities[0]?.type.toLowerCase();
  const focusByActivity: Record<string, string> = {
    run: 'endurance',
    running: 'endurance',
    cycle: 'endurance',
    cycling: 'endurance',
    walk: 'endurance',
    walking: 'endurance',
    strength: 'strength',
    yoga: 'mobility',
  };
  const focus = goal || (activityFocus ? focusByActivity[activityFocus] ?? activityFocus : undefined);
  const workouts = await Workout.find().lean();
  const suggestions = workouts
    .map((workout) => ({
      ...workout,
      reason: workout.focus.toLowerCase() === focus
        ? `Recommended to support your ${goal || focus} goal${activityFocus ? ` and recent ${activityFocus} activity` : ''}.`
        : `A complementary ${workout.focus} workout for variety.`,
    }))
    .sort((left, right) => Number(right.focus.toLowerCase() === focus) - Number(left.focus.toLowerCase() === focus));
  return suggestions;
}

export { User };
