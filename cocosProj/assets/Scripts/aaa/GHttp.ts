/**请求方式类型
 * - GET：GET方式请求数据
 * - POST：POST方式请求数据
 */
type RequestType = "GET" | "POST";
/**重试类型
 * - None: 不重试
 * - LessFast: 少次数低间隔重试
 * - MoreSlow: 多次数高间隔重试
 */
type RetryMode = "None" | "LessFast" | "MoreSlow";
type ContentType = "application/json" | "application/x-www-form-urlencoded";

/**http通信模块 */
export class GHttp {
	/**默认的请求方式 */
	private _requestType: RequestType = "POST";
	/**重试模式枚举 */
	private _retryMode: RetryMode = "None";
	/**默认方式 */
	private _contentType: ContentType = "application/json";

	/**设置一些默认值
	 * @param optional.requestType 设置默认的请求方式，默认为 'POST'
	 * @param optional.retryMode 设置默认的重试模式，默认为 'None'
	 */
	setDefault(
		optional: { requestType?: RequestType; retryMode?: RetryMode } = {}
	) {
		for (let key of Object.keys(optional)) {
			if (typeof this["_" + key] !== "undefined") {
				this["_" + key] = optional[key];
			}
		}
	}

	/**请求一个数据异步版本
	 * @param url 请求数据的url地址
	 * @param data 请求附带的参数数据，对象类型
	 * @param onSuccess 请求成功的回调函数
	 * @param optional 一些可选参数
	 * @param optional.requestType 请求方式，不设置就采用默认值 'POST'
	 * @param optional.onFail 失败的回调函数
	 * @param optional.retryMode 重试模式，不设置就采用默认值 'None'
	 * @param optional.context 请求的上下文，一般为当前组件脚本，this
	 */
	async requestAsync<T = any>(
		url: string,
		data: object,
		optional: {
			requestType?: RequestType;
			onFail?: () => void;
			retryMode?: RetryMode;
			context?: { isValid: boolean };
			contentType?: ContentType;
			transferJson?: boolean;
			head?: string;
		} = {}
	): Promise<T> {
		let {
			requestType,
			onFail,
			retryMode,
			context,
			contentType,
			transferJson,
			head,
		} = optional;
		return new Promise((resolve, reject) => {
			try {
				this.request(
					url,
					data,
					(rsp: T) => {
						resolve(rsp);
					},
					{
						requestType,
						onFail: () => {
							onFail && onFail();
							reject();
						},
						retryMode,
						context,
						contentType,
						transferJson,
						head,
					}
				);
			} catch (e) {
				reject();
			}
		});
	}

	/**请求一个数据
	 * @param url 请求数据的url地址
	 * @param data 请求附带的参数数据，对象类型
	 * @param onSuccess 请求成功的回调函数
	 * @param optional 一些可选参数
	 * @param optional.requestType 请求方式，不设置就采用默认值
	 * @param optional.onFail 失败的回调函数
	 * @param optional.retryMode 重试模式，不设置就采用默认值
	 * @param optional.context 请求的上下文，一般为当前组件脚本，this
	 */
	request<T = any>(
		url: string,
		data: object,
		onSuccess: (data: T) => void,
		optional: {
			requestType?: RequestType;
			onFail?: () => void;
			retryMode?: RetryMode;
			context?: { isValid: boolean };
			contentType?: ContentType;
			transferJson?: boolean;
			head?: string;
			timeout?: number
		} = {}
	) {
		//可选参数处理
		let {
			requestType = this._requestType,
			onFail,
			retryMode = this._retryMode,
			context,
			contentType = this._contentType,
			transferJson = true,
			head = "",
			timeout = 5000,
		} = optional;
		//数据容错处理
		data = data || {};

		if (requestType === "GET") {
			//参数加入
			if (Object.keys(data).length > 0) {
				url += "?";
				let index = 0;
				for (let key in data) {
					if (index > 0) url += "&";
					url += `${key}=${data[key]}`;
					index++;
				}
			}
			console.log("Get url:", url);
		}

		//通用操作
		let xhr = new XMLHttpRequest();
		xhr.open(requestType, url, true);
		//默认json
		// xhr.setRequestHeader('Accept', '*');
		xhr.setRequestHeader("Content-Type", contentType);
		if (head != "") {
			xhr.setRequestHeader("Authorization", head);
		}
		xhr.timeout = timeout;
		xhr.ontimeout = () => {
			xhr.abort();
			console.error("请求超时了");
			onFail && onFail();
		};
		xhr.onerror = () => {
			console.error("状态错误:", xhr.status);
			onFail && onFail();
		};
		xhr.onreadystatechange = () => {
			console.warn("url:", url);
			console.warn("status:", xhr.status);
			console.warn("readyState:", xhr.readyState);
			console.warn("respone:", xhr.responseText);
			if (xhr.readyState === 4 && xhr.status >= 200 && xhr.status < 300) {
				let respone = xhr.responseText;
				try {
					let res: T = JSON.parse(respone);
					if (!context || context.isValid) {
						onSuccess(res);
					} else if (typeof respone == "object") {
						onSuccess(res);
					} else {
						console.warn("脚本已经失效了");
						onFail && onFail();
					}
				} catch (e) {
					console.error("返回的不是json", respone, e);
					console.error(e);
					onFail && onFail();
				}
			}
		};

		if (requestType === "POST") {
			let info = null;
			if (transferJson) {
				info = JSON.stringify(data);
			} else {
				info = data;
			}
			console.log(`Post url:${url} json:${info}`);
			xhr.send(info);
		} else {
			xhr.send();
		}
	}
}
/**暴露全局提示 */
declare global {
	/**http通信模块 */
	const GHttp: GHttp;
}
window["GHttp"] = new GHttp();
