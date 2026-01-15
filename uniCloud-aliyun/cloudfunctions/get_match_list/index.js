'use strict';
const db = uniCloud.database();
const dbCmd = db.command;

exports.main = async (event, context) => {
	const { my_uid } = event;
	
	if (!my_uid) {
		return { code: -1, msg: '请先登录' };
	}

    console.log('正在查询用户匹配:', my_uid);

	// 1. 查询 matches 表 (schema 定义 users 为数组)
    // 直接查询数组包含
	const res = await db.collection('matches').where({
        users: my_uid
    }).orderBy('last_time', 'desc').get();

    console.log('查到的匹配记录数:', res.data.length);

	if (res.data.length === 0) {
		return { code: 0, data: [] };
	}

	let matches = res.data;
	let friendUids = [];
	
    // 2. 提取好友 ID
	matches.forEach(m => {
        // users 是一个数组 [uid1, uid2]，找到不等于 my_uid 的那个就是好友
        if (Array.isArray(m.users)) {
            let fid = m.users.find(u => u !== my_uid);
            // 如果两个ID一样（虽然不应该发生），或者找不到，就可能 undefined
            if(fid) friendUids.push(String(fid).trim());
        }
	});

    console.log('对方的好友ID列表:', friendUids);

    if (friendUids.length === 0) {
        return { code: 0, data: [] };
    }

	// 3. 批量查询对方的用户信息
	const userRes = await db.collection('users').where({
		_id: dbCmd.in(friendUids)
	}).field({
		nickname: true,
		avatar: true
	}).get();

	let userMap = {};
	userRes.data.forEach(u => {
		userMap[u._id] = u;
	});

    // 4. 组装结果
	let result = matches.map(m => {
        let friendId = '';
        if (Array.isArray(m.users)) {
             friendId = m.users.find(u => u !== my_uid);
        }
		let friend = userMap[friendId] || {};
		
		return {
			match_id: m._id,
			friend_uid: friendId,
			friend_name: friend.nickname || '未知用户',
			friend_avatar: friend.avatar || 'https://picsum.photos/200',
			last_msg: m.last_msg || '你们已经匹配成功，快去打招呼吧！', 
			match_time: m.last_time || m.create_date, // 优先用最后互动时间
            unread: 0 
		};
	});

	return { code: 0, data: result };
};
