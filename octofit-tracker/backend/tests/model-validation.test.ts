import { describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../src/models/index.js';

describe('model value validation', () => {
  it('rejects blank required identity and team fields', () => {
    expect(new User({ name: ' ', email: ' ', fitnessGoal: ' ' }).validateSync()?.errors).toMatchObject({
      name: expect.anything(),
      email: expect.anything(),
      fitnessGoal: expect.anything(),
    });
    expect(new Team({ name: ' ', mascot: ' ' }).validateSync()?.errors).toMatchObject({
      name: expect.anything(),
      mascot: expect.anything(),
    });
  });

  it('accepts positive fractional minutes but rejects invalid durations and negative points', () => {
    const activity = new Activity({
      user: new mongoose.Types.ObjectId(),
      team: new mongoose.Types.ObjectId(),
      type: 'run',
      minutes: 0.5,
      points: 0,
      occurredAt: new Date(),
    });
    const workout = new Workout({ title: 'Intervals', focus: 'endurance', minutes: 0.5, difficulty: 'moderate' });
    expect(activity.validateSync()).toBeUndefined();
    expect(workout.validateSync()).toBeUndefined();

    for (const minutes of [0, -1, Infinity]) {
      activity.minutes = minutes;
      workout.minutes = minutes;
      expect(activity.validateSync()?.errors.minutes).toBeDefined();
      expect(workout.validateSync()?.errors.minutes).toBeDefined();
    }
    activity.minutes = 1;
    activity.points = -1;
    expect(activity.validateSync()?.errors.points).toBeDefined();
  });
});
