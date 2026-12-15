import { asyncHandler } from './asyncHandler.js';
import { httpError } from './httpError.js';
import { cleanBody } from './clean.js';

const RESERVED = new Set(['search', 'sort', 'limit']);
const escapeRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Generic CRUD controller factory.
 * list supports: ?field=value filters (schema fields), ?search=text (searchFields), ?sort=, ?limit=
 */
export const crud = (Model, opts = {}) => {
  const {
    populate = [],
    searchFields = [],
    sort = '-createdAt',
    beforeCreate,
    afterCreate,
    beforeUpdate,
    afterUpdate,
    beforeDelete,
  } = opts;

  const withPopulate = (query) => {
    populate.forEach((p) => query.populate(p));
    return query;
  };

  const findOne = async (id) => {
    const doc = await withPopulate(Model.findById(id));
    if (!doc) throw httpError(404, `${Model.modelName} not found`);
    return doc;
  };

  return {
    list: asyncHandler(async (req, res) => {
      const filter = {};
      for (const [key, value] of Object.entries(req.query)) {
        if (RESERVED.has(key) || value === '') continue;
        if (Model.schema.path(key)) filter[key] = value;
      }
      if (req.query.search && searchFields.length) {
        const rx = new RegExp(escapeRx(req.query.search), 'i');
        filter.$or = searchFields.map((f) => ({ [f]: rx }));
      }
      const limit = Math.min(Number(req.query.limit) || 1000, 2000);
      const data = await withPopulate(Model.find(filter).sort(req.query.sort || sort).limit(limit));
      res.json({ success: true, count: data.length, data });
    }),

    get: asyncHandler(async (req, res) => {
      res.json({ success: true, data: await findOne(req.params.id) });
    }),

    create: asyncHandler(async (req, res) => {
      const body = cleanBody(req.body);
      if (beforeCreate) await beforeCreate(req, body);
      const doc = await Model.create(body);
      if (afterCreate) await afterCreate(req, doc);
      res.status(201).json({ success: true, message: `${Model.modelName} created`, data: await findOne(doc._id) });
    }),

    update: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw httpError(404, `${Model.modelName} not found`);
      const body = cleanBody(req.body, { forUpdate: true });
      if (beforeUpdate) await beforeUpdate(req, body, doc);
      doc.set(body);
      await doc.save();
      if (afterUpdate) await afterUpdate(req, doc);
      res.json({ success: true, message: `${Model.modelName} updated`, data: await findOne(doc._id) });
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw httpError(404, `${Model.modelName} not found`);
      if (beforeDelete) await beforeDelete(req, doc);
      await doc.deleteOne();
      res.json({ success: true, message: `${Model.modelName} deleted` });
    }),
  };
};
