'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
	const { from_uid, to_uid, content } = event;
	
	if (!from_uid || !to_uid || !content) {
		return { code: -1, msg: '参数错误' };
	}

	try {
		const now = Date.now();

		// 1. 写入消息表
		const res = await db.collection('messages').add({
			from_uid: from_uid,
			to_uid: to_uid,
			content: content,
			create_date: now,
			is_read: false
		});

		// 2. 更新匹配表 matches 的最后一条消息和时间
		// 我们需要找到这两个人对应的 match 记录
		// users 数组包含这两个人
		const matchRes = await db.collection('matches').where({
			users: dbCmd.all([from_uid, to_uid])
		}).update({
			last_msg: content,
			last_time: now
		});

		return {
			code: 0,
			msg: '发送成功',
			data: res
		};
	} catch (e) {
		return {
			code: -1,
			msg: '发送失败: ' + e.message
		};
	}
};

