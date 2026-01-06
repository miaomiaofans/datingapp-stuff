'use strict';
const db = uniCloud.database();

exports.main = async (event, context) => {
	// 不再指定 doc('user_options')，而是直接取第一条
	const res = await db.collection('sys_config').limit(1).get();
	
	if (res.data.length > 0) {
		return {
			code: 0,
			data: res.data[0]
		};
	} else {
		// 如果云端真的没数据，返回默认兜底数据
		return {
			code: 0,
			data: {
				gender: ["男", "女"],
				education: ["高中及以下", "大专", "本科", "硕士", "博士"],
				income: ["5万以下", "5-10万", "10-20万", "20-50万", "50万以上"],
				height_range: { min: 140, max: 220 },
				weight_range: { min: 35, max: 120 }
			}
		};
	}
};