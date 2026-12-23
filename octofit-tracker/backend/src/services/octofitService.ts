import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.isValidObjectId(value);
}

function inputObject(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw httpError(400, 'Request body must be an object');
  }
  return input as Record<string, unknown>;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const body = inputObject(input);
  const { userId, teamId, type, minutes } = body;

  if (!isObjectId(userId) || !isObjectId(teamId)) throw httpError(400, 'A valid userId and teamId are required');
  if (typeof type !== 'string' || !type.trim()) throw httpError(400, 'A valid activity type is required');
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) throw httpError(400, 'Minutes must be a positive number');

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) throw httpError(404, 'User or team not found');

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
  const body = inputObject(input);
  const { name, mascot, members = [] } = body;
  if (typeof name !== 'string' || !name.trim()) throw httpError(400, 'Team name is required');
  if (typeof mascot !== 'string' || !mascot.trim()) throw httpError(400, 'Team mascot is required');
  if (!Array.isArray(members) || !members.every(isObjectId)) throw httpError(400, 'Members must contain valid user IDs');

  if (members.length) {
    const count = await User.countDocuments({ _id: { $in: members } });
    if (count !== members.length) throw httpError(404, 'One or more team members were not found');
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const teams = await Team.find().lean();
  const activities = await Activity.find().lean();
  const totals = new Map<string, number>();

  for (const activity of activities) {
    const teamId = activity.team?.toString();
    if (teamId) totals.set(teamId, (totals.get(teamId) ?? 0) + (activity.points ?? 0));
  }

  return teams
    .map((team) => ({ teamName: team.name, totalPoints: totals.get(team._id.toString()) ?? 0, rank: 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) throw httpError(404, 'User not found');

  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(10).lean();
  const recentTypes = new Set(recentActivities.map((activity) => activity.type?.toLowerCase()).filter(Boolean));
  const focus = recentTypes.has('run') ? 'endurance'
    : recentTypes.has('strength') ? 'strength'
      : user.fitnessGoal;

  const workout = await Workout.findOne({ focus }).lean();
  if (!workout) throw httpError(404, 'No matching workout found');

  const activityDescription = recentActivities[0]?.type
    ? `Based on your recent ${recentActivities[0].type} activity`
    : `Based on your ${focus} goal`;
  return [{ ...workout, reason: `${activityDescription}; this workout supports ${focus}.` }];
}

export { User };
