import type { Model, PipelineStage, Types, UpdateQuery } from 'mongoose'

interface Tenanted {
  organizationId: Types.ObjectId
}

type ModelFilter<T> = NonNullable<Parameters<Model<T>['find']>[0]>
type ModelCreateInput<T> = Parameters<Model<T>['create']>[0]

export class TenantRepository<T extends Tenanted> {
  constructor(
    private readonly model: Model<T>,
    private readonly organizationId: Types.ObjectId,
  ) {}

  /** Spread first, tenant last: a caller-supplied organizationId can never win. */
  private scope(filter: Record<string, unknown> = {}): ModelFilter<T> {
    return { ...filter, organizationId: this.organizationId } as unknown as ModelFilter<T>
  }

  find(filter?: Record<string, unknown>) {
    return this.model.find(this.scope(filter))
  }

  findOne(filter?: Record<string, unknown>) {
    return this.model.findOne(this.scope(filter))
  }

  findById(id: string) {
    return this.model.findOne(this.scope({ _id: id }))
  }

  count(filter?: Record<string, unknown>) {
    return this.model.countDocuments(this.scope(filter))
  }

  create(data: Partial<Omit<T, 'organizationId'>>) {
    return this.model.create({
      ...data,
      organizationId: this.organizationId,
    } as unknown as ModelCreateInput<T>)
  }

  updateById(id: string, update: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(this.scope({ _id: id }), update, {
      returnDocument: 'after',
      runValidators: true,
    })
  }

  deleteById(id: string) {
    return this.model.findOneAndDelete(this.scope({ _id: id }))
  }

  deleteMany(filter?: Record<string, unknown>) {
    return this.model.deleteMany(this.scope(filter))
  }

  updateMany(filter: Record<string, unknown> = {}, update: UpdateQuery<T>) {
    return this.model.updateMany(this.scope(filter), update)
  }

  aggregate<R>(pipeline: PipelineStage[]) {
    return this.model.aggregate<R>([{ $match: { organizationId: this.organizationId } }, ...pipeline])
  }
}