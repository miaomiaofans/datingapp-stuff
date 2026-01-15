'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
	const { my_uid, friend_uid } = event;
	
	if (!my_uid || !friend_uid) {
		return { code: -1, msg: '参数错误' };
	}

	try {
		// 查询我和朋友之间的聊天记录
		// 条件：(from=me AND to=friend) OR (from=friend AND to=me)
		const res = await db.collection('messages').where(
			dbCmd.or([
				{
					from_uid: my_uid,
					to_uid: friend_uid
				},
				{
					from_uid: friend_uid,
					to_uid: my_uid
				}
			])
		).orderBy('create_date', 'asc') // 按时间正序排列
		.limit(100) // 限制最近100条
		.get();

		return {
			code: 0,
			data: res.data
		};
	} catch (e) {
		return {
			code: -1,
			msg: '获取失败'
		};
	}
};

