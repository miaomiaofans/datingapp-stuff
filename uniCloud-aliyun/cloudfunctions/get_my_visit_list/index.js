'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
    const { my_uid } = event;
    if (!my_uid) return { code: -1, msg: '请先登录' };

    try {
        // 查询我访问过谁
        const visitsRes = await db.collection('visits').where({
            from_uid: my_uid
        }).orderBy('update_date', 'desc').limit(50).get();

        if (visitsRes.data.length === 0) {
            return { code: 0, data: [] };
        }

        const visitedUids = visitsRes.data.map(item => item.to_uid);

        // 获取被访问者详情
        const usersRes = await db.collection('users').where({
            _id: dbCmd.in(visitedUids)
        }).field({
            _id: true,
            nickname: true,
            avatar: true,
            gender: true,
            age: true,
            city: true
        }).get();

        // 组合数据
        const result = visitsRes.data.map(visit => {
            const user = usersRes.data.find(u => u._id === visit.to_uid);
            return user ? { ...user, update_date: visit.update_date } : null;
        }).filter(item => item !== null);

        return { code: 0, data: result };

    } catch (e) {
        return { code: -1, msg: e.message };
    }
};

