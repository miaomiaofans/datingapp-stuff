'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
	const { my_uid } = event;
	
	if (!my_uid) {
		return { code: -1, msg: '请先登录' };
	}

	// 1. 查询 matches 表，找出所有跟我相关的匹配记录
	// (我是 uid1 或者 我是 uid2)
	const res = await db.collection('matches').where(
		dbCmd.or([
			{ uid1: my_uid },
			{ uid2: my_uid }
		])
	).orderBy('match_time', 'desc').get();

	if (res.data.length === 0) {
		return { code: 0, data: [] };
	}

	let matches = res.data;
	let friendUids = [];
	
	// 2. 提取出对方的 UID
	matches.forEach(m => {
		let fid = (m.uid1 === my_uid) ? m.uid2 : m.uid1;
		friendUids.push(fid);
	});

	// 3. 批量查询对方的用户信息
	const userRes = await db.collection('users').where({
		_id: dbCmd.in(friendUids)
	}).field({
		nickname: true,
		avatar: true
	}).get();

	// 4. 将用户信息组装回匹配列表
	let userMap = {};
	userRes.data.forEach(u => {
		userMap[u._id] = u;
	});

	let result = matches.map(m => {
		let friendId = (m.uid1 === my_uid) ? m.uid2 : m.uid1;
		let friend = userMap[friendId] || {};
		
		return {
			match_id: m._id,
			friend_uid: friendId,
			friend_name: friend.nickname || '未知用户',
			friend_avatar: friend.avatar || 'https://picsum.photos/200',
			last_msg: '你们已经匹配成功，快去打招呼吧！', // 暂时写死，后续可扩展真实聊天记录
			match_time: m.match_time,
            unread: 0 // 暂时写死
		};
	});

	return { code: 0, data: result };
};

