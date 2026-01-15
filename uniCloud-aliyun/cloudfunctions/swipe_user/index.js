'use strict';
const db = uniCloud.database();
const _ = db.command;

exports.main = async (event, context) => {
	const { target_uid, action } = event; // action: 'like' 或 'dislike'
	const my_uid = event.my_uid; // 这里的 my_uid 暂时由前端传过来，正式上线建议用 context.AUTH 获取

	if (!target_uid || !action || !my_uid) {
		return { code: -1, msg: '参数错误' };
	}

	if (target_uid === my_uid) {
		return { code: -1, msg: '不能喜欢自己' };
	}

	const interactions = db.collection('interactions');
	const matches = db.collection('matches');
	const users = db.collection('users');

	try {
		// 1. 记录操作 (使用 try-catch 防止重复点击导致的唯一索引冲突报错)
		try {
			await interactions.add({
				from_uid: my_uid,
				to_uid: target_uid,
				type: action,
				create_date: Date.now()
			});
		} catch (e) {
			// 如果已经记录过，就不报错，直接返回成功（视为幂等操作）
			// 除非想允许用户改主意？Tinder通常是不允许反悔的
			console.log('Interaction exists, skipping insert.');
		}

		// 2. 如果是“不喜欢”，直接结束
		if (action === 'dislike') {
			return { code: 0, msg: 'Pass', is_match: false };
		}

		// 3. 如果是“喜欢”，检查对方是否也喜欢了我
		if (action === 'like') {
			const res = await interactions.where({
				from_uid: target_uid,
				to_uid: my_uid,
				type: 'like'
			}).count();

			// 对方也喜欢了我！MATCH！
			if (res.total > 0) {
				// 检查是否已经建立过匹配关系
				const matchCheck = await matches.where({
					users: _.all([my_uid, target_uid])
				}).count();

				if (matchCheck.total === 0) {
					await matches.add({
						users: [my_uid, target_uid],
						create_date: Date.now(),
						last_time: Date.now(),
						last_msg: '你们配对成功啦，开始聊天吧！'
					});
				}

				return { code: 0, msg: 'It\'s a Match!', is_match: true };
			}
		}

		return { code: 0, msg: 'Liked', is_match: false };

	} catch (e) {
		return { code: -1, msg: '操作失败: ' + e.message };
	}
};


