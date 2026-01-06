'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	// event 就是前端传来的 userInfo
	const userInfo = event;
	const openid = userInfo.openid;
	
	if (userInfo.birthday) {
		const birthDate = new Date(userInfo.birthday);
		const today = new Date();
		let age = today.getFullYear() - birthDate.getFullYear();
		const m = today.getMonth() - birthDate.getMonth();
		if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
			age--;
		}
		userInfo.age = age; // 自动写入 age 字段
	}
	
	if (!openid) {
		return { code: -1, msg: '缺少OpenID，无法更新' };
	}
	
	// 删除临时字段 _id (如果有的话，防止主键冲突)
	delete userInfo._id;
	
	try {
		const collection = db.collection('users');
		
		// 查找 openid 匹配的记录并更新
		const whereRes = await collection.where({ openid: openid }).update(userInfo);
		
		if (whereRes.updated === 0) {
			// 如果没更新到，可能是新用户数据异常，或者 openid 对不上
			// 这里做一个容错：如果更新失败，尝试直接查一下是否存在
			const check = await collection.where({ openid: openid }).get();
			if (check.data.length === 0) {
				return { code: -1, msg: '未找到该用户，请重新登录' };
			}
            // 可能是数据没变化，也算成功
		}
		
		return {
			code: 0,
			msg: '资料保存成功',
			data: userInfo
		};
	} catch (e) {
		return {
			code: -1,
			msg: '数据库错误：' + e.message
		};
	}
};