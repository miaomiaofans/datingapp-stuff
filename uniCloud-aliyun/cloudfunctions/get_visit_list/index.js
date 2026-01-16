'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
    const { my_uid } = event;
    if (!my_uid) return { code: -1, msg: '请先登录' };

    try {
        const visitsRes = await db.collection('visits').where({
            to_uid: my_uid
        }).orderBy('update_date', 'desc').limit(50).get();

        if (visitsRes.data.length === 0) {
            return { code: 0, data: [] };
        }

        const visitorUids = visitsRes.data.map(item => item.from_uid);

        const usersRes = await db.collection('users').where({
            _id: dbCmd.in(visitorUids)
        }).field({
            _id: true,
            nickname: true,
            avatar: true,
            gender: true,
            age: true,
            city: true
        }).get();

        const result = visitsRes.data.map(visit => {
            const user = usersRes.data.find(u => u._id === visit.from_uid);
            return user ? { ...user, update_date: visit.update_date } : null;
        }).filter(item => item !== null);

        return { code: 0, data: result };

    } catch (e) {
        return { code: -1, msg: e.message };
    }
};

