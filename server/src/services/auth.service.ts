import bcrypt from 'bcryptjs'
import { Organization } from '../models/Organization.js'
import { User } from '../models/User.js'
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js'
import { roleFor } from '../utils/admin.js'
import { AppError } from '../utils/AppError.js'
import { signToken } from '../utils/token.js'

// Compared against when the email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

type UserDoc = InstanceType<typeof User>

const organizationOf = (user: UserDoc) => (user.organizationId ? Organization.findById(user.organizationId) : null)

/** ADMIN_EMAILS stays the single source of truth for platform admins. */
async function syncPlatformRole(user: UserDoc): Promise<void> {
  const role = roleFor(user.email)
  if (user.role !== role) {
    await User.updateOne({ _id: user._id }, { role })
    user.role = role
  }
}

export async function register(input: RegisterInput) {
  const { name, email, password, organizationName } = input
  if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists.')

  const user = new User({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: roleFor(email),
    orgRole: 'owner',
  })
  const organization = await Organization.create({
    name: organizationName ?? `${name}'s business`,
    createdBy: user._id,
  })

  user.organizationId = organization._id
  try {
    await user.save()
  } catch (err) {
    // No multi-document transaction on the free tier: undo the organization instead.
    await Organization.deleteOne({ _id: organization._id })
    throw err
  }
  return { token: signToken(user.id), user, organization }
}

export async function login(input: LoginInput) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash')
  const valid = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !valid) throw new AppError(401, 'Incorrect email or password.')
  if (user.isActive === false) throw new AppError(403, 'Your account has been deactivated. Contact your administrator.')

  await syncPlatformRole(user)
  return { token: signToken(user.id), user, organization: await organizationOf(user) }
}

export async function profile(userId: string) {
  const user = await User.findById(userId)
  if (!user) throw new AppError(404, 'Account not found.')
  await syncPlatformRole(user)
  return { user, organization: await organizationOf(user) }
}