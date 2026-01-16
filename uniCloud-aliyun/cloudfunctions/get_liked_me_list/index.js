'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
    const { my_uid } = event;
    if (!my_uid) return { code: -1, msg: '请先登录' };

    try {
        const interactionsRes = await db.collection('interactions').where({
            to_uid: my_uid,
            type: 'like'
        }).orderBy('create_date', 'desc').limit(50).get();

        if (interactionsRes.data.length === 0) {
            return { code: 0, data: [] };
        }

        const likerUids = interactionsRes.data.map(item => item.from_uid);

        const usersRes = await db.collection('users').where({
            _id: dbCmd.in(likerUids)
        }).field({
            _id: true,
            nickname: true,
            avatar: true,
            gender: true,
            age: true,
            city: true
        }).get();

        const result = interactionsRes.data.map(interaction => {
            const user = usersRes.data.find(u => u._id === interaction.from_uid);
            return user ? { ...user, create_date: interaction.create_date } : null;
        }).filter(item => item !== null);

        return { code: 0, data: result };

    } catch (e) {
        return { code: -1, msg: e.message };
    }
};

