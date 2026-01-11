'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	const { openid } = event;
	
	if (!openid) return { code: -1, msg: '缺少OpenID' };
	
	try {
		const res = await db.collection('users').where({ openid: openid }).field({ 'photos': true }).get();
		
		if (res.data.length > 0) {
			return {
				code: 0,
				data: res.data[0].photos || []
			};
		}
		return { code: 0, data: [] };
	} catch (e) {
		return { code: -1, msg: '读取失败' };
	}
};