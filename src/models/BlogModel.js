const BlogPost = require('./BlogPost');

function slugify(text) {
    return text.toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s-]+/g, '-')
        .replace(/^-|-$/g, '');
}

async function uniqueSlug(base, excludeId = null) {
    let slug = base, count = 1;
    while (true) {
        const query = { slug };
        if (excludeId) query._id = { $ne: excludeId };
        const exists = await BlogPost.exists(query);
        if (!exists) break;
        slug = `${base}-${count++}`;
    }
    return slug;
}

function toRow(doc) {
    return {
        id:         doc._id.toString(),
        title:      doc.title,
        slug:       doc.slug,
        excerpt:    doc.excerpt,
        content:    doc.content,
        category:   doc.category,
        image:      doc.image,
        status:     doc.status,
        created_at: doc.created_at ? new Date(doc.created_at).toISOString().slice(0, 19).replace('T', ' ') : '',
        updated_at: doc.updated_at ? new Date(doc.updated_at).toISOString().slice(0, 19).replace('T', ' ') : '',
    };
}

const BlogModel = {
    async getAll(status = null, limit = null, offset = 0, category = null) {
        const filter = {};
        if (status)   filter.status   = status;
        if (category) filter.category = category;
        let q = BlogPost.find(filter).sort({ created_at: -1 });
        if (limit) q = q.skip(offset).limit(limit);
        return (await q.lean()).map(toRow);
    },

    async countAll(status = null, category = null) {
        const filter = {};
        if (status)   filter.status   = status;
        if (category) filter.category = category;
        return BlogPost.countDocuments(filter);
    },

    async getById(id) {
        try {
            const doc = await BlogPost.findById(id).lean();
            return doc ? toRow(doc) : null;
        } catch { return null; }
    },

    async getBySlug(slug) {
        const doc = await BlogPost.findOne({ slug, status: 'published' }).lean();
        return doc ? toRow(doc) : null;
    },

    async getCategories() {
        const cats = await BlogPost.distinct('category', { status: 'published' });
        return cats.map(c => ({ category: c }));
    },

    async insert(data) {
        const slug = await uniqueSlug(slugify(data.title));
        const doc  = await BlogPost.create({
            title:    data.title,
            slug,
            excerpt:  data.excerpt  || '',
            content:  data.content  || '',
            category: data.category || 'General',
            image:    data.image    || '',
            status:   data.status   || 'draft',
        });
        return doc._id.toString();
    },

    async update(id, data) {
        try {
            await BlogPost.findByIdAndUpdate(id, {
                title:      data.title      || '',
                excerpt:    data.excerpt    || '',
                content:    data.content    || '',
                category:   data.category   || 'General',
                image:      data.image      || '',
                status:     data.status     || 'draft',
                updated_at: new Date(),
            });
        } catch {}
    },

    async delete(id) {
        try { await BlogPost.findByIdAndDelete(id); } catch {}
    },
};

module.exports = BlogModel;
