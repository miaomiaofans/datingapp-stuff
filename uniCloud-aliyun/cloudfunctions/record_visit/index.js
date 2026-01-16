'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
    const { from_uid, to_uid } = event;
    if (!from_uid || !to_uid) return { code: -1, msg: '参数错误' };
    if (from_uid === to_uid) return { code: 0, msg: '自己访问自己' };

    const now = Date.now();

    try {
        const res = await db.collection('visits').where({
            from_uid: from_uid,
            to_uid: to_uid
        }).get();

        if (res.data.length > 0) {
            await db.collection('visits').doc(res.data[0]._id).update({
                update_date: now
            });
        } else {
            await db.collection('visits').add({
                from_uid,
                to_uid,
                update_date: now
            });
        }
        return { code: 0, msg: 'success' };
    } catch (e) {
        return { code: -1, msg: e.message };
    }
};

