import NetworkManager from "../DataManager/NetworkManager";
import SDKManager from "../DataManager/SDKManager";
import { SaveLocalDataConfigHelper } from "../DataTool/SaveLocalDataConfigHelper";
import Secure from "../Framework/Secure/Secure";
import WindowHelper from "../Helper/WindowHelper";
import Global from "../Utils/Global";

export default class VersionControl {
	private static _instance: VersionControl;

	public static get s_instance(): VersionControl {
		if (!VersionControl._instance) {
			VersionControl._instance = new VersionControl();
		}
		return VersionControl._instance;
	}

	private versionInfo: {
		Channel: number;
		GameResVersion: string;
		GameResHotUpdateUrl: string;
		TableVersion: string;
		TableUrl: string;
	} = {
			Channel: undefined,
			GameResVersion: undefined,
			GameResHotUpdateUrl: undefined,
			TableVersion: undefined,
			TableUrl: undefined,
		};

	private localSaveDataItem(itemName: string, item: any) {
		if (item == undefined || item == null) {
			console.error("item is null or empty");
			return;
		}

		if (!itemName) {
			console.error("input right name");
			return;
		}
		cc.sys.localStorage.setItem(itemName, item);
	}

	private getDataItem(itemName: string) {
		let str: any = cc.sys.localStorage.getItem(itemName);
		if (!str) {
			return null;
		}
		return str;
	}

	init(cb: Function) {
		console.log("channel:", SDKManager.s_instance.getChannel().channel);
		console.log("lastLoginId:", SaveLocalDataConfigHelper.s_instance.getDataItem("lastLoginId"));

		NetworkManager.postWithoutDefaultParam(
			"VersionInfo",
			{
				channel: SDKManager.s_instance.getChannel().channel,
				lastLoginId:
					SaveLocalDataConfigHelper.s_instance.getDataItem("lastLoginId"),
			},
			(e) => {
				console.log("test 拿到了版本信息");
				console.log(e.data);
				console.log("渠道" + SDKManager.s_instance.getChannel().channel);
				console.log("版本信息" + JSON.stringify(e.data));
				if (e.data.errCode == 0) {
					this.versionInfo = JSON.parse(e.data.data);
				} else if (e.data.errCode == 8888) {
					// 停服维护状态码8888
					Global.s_instance.stopSave = true;
					const after = e.data.showQQ
						? SDKManager.s_instance.getChannel().qq
						: "";
					WindowHelper.s_instance.openWnd(
						"Message",
						() => {
							cc.game.end();
						},
						[e.data.tip + after]
					);
					return;
				}
				cb();
			},
			() => {
				cb();
			}
		);
	}

	async getTableData(cb: Function, fail: Function) {
		const localCache = this.getDataItem("HelloBoss_TableData");
		if (localCache) {
			const data = JSON.parse(localCache);
			if (data.version == this.versionInfo.TableVersion) {
				console.log("本地缓存表数据版本相同，读取本地缓存");
				Global.s_instance.loadingLog.push("【游戏配置加载】无需更新游戏配置，开始加载配置")
				cb(JSON.parse(Secure.AESDecrypt(data.data)));
				Global.s_instance.loadingLog.push("【游戏配置加载】游戏配置加载成功")
				return;
			}
			console.log("本地缓存版本不同");
		}
		console.log("版本变动，读取远程表数据");
		Global.s_instance.loadingLog.push("【游戏配置加载】检测到游戏配置更新，开始拉取新版本配置")
		console.log(this.versionInfo.TableUrl);
		Global.s_instance.loadingLog.push("【游戏配置加载】获取配置清单")
		const downloader = new GameDownloader(this.versionInfo.TableUrl, () => { })
		await downloader.start()
		if (downloader.state !== "ok") {
			Global.s_instance.loadingLog.push("【游戏配置加载】获取配置清单失败")
			console.log("表数据加载失败");
			fail();
			return
		}

		Global.s_instance.loadingLog.push(`【游戏配置加载】获取配置清单成功，重试次数${downloader.retry}`)
		let p = 0;
		let totalP = downloader.data.urls.length;
		const updateProgress = () => {
			p++;
			if (LoadingScene) LoadingScene.load_table_data(p / totalP);
		}
		const ds: GameDownloader[] = downloader.data.urls.map(u => new GameDownloader(u, updateProgress))
		const slice = Math.ceil(ds.length / 5)
		for (let i = 0; i < slice; i++) {
			const start = i * 5
			const end = (i + 1) * 5
			await Promise.all(ds.slice(start, end).map(d => d.start()))
		}
		ds.forEach((d, i) => {
			Global.s_instance.loadingLog.push(`【游戏配置加载】配置${i}拉取，状态：${d.state}，重试次数：${d.retry}`)
		})
		if (ds.some(d => d.state !== "ok")) {
			Global.s_instance.loadingLog.push("【游戏配置加载】配置拉取错误")
			fail();
			return
		}

		Global.s_instance.loadingLog.push("【游戏配置加载】配置拉取成功，校验数据完整性")
		const datas = ds.map(d => d.data)
		const ok = datas.every(({ data, size, md5 }) => data.length == size && Secure.MD5(data) == md5)
		if (!ok) {
			Global.s_instance.loadingLog.push("【游戏配置加载】配置拉取错误")
			fail();
			return
		}

		const enc = datas.map(d => d.data).join("")
		Global.s_instance.loadingLog.push("【游戏配置加载】解析数据")
		const data = JSON.parse(Secure.AESDecrypt(enc));
		Global.s_instance.loadingLog.push("【游戏配置加载】解析数据成功")
		const newCache = {
			version: this.versionInfo.TableVersion,
			data: enc,
		};
		Global.s_instance.loadingLog.push("【游戏配置加载】替换旧的配置信息")
		console.log("设置表文件本地缓存");
		this.localSaveDataItem(
			"HelloBoss_TableData",
			JSON.stringify(newCache)
		);
		Global.s_instance.loadingLog.push("【游戏配置加载】初始化")
		cb(data);
		Global.s_instance.loadingLog.push("【游戏配置加载】游戏配置加载成功")
	}

	getGameResVersion() {
		return this.versionInfo.GameResVersion;
	}

	getGameResHotUpdateUrl() {
		return this.versionInfo.GameResHotUpdateUrl;
	}

	getTableVersion() {
		return this.versionInfo.TableVersion;
	}
}


class GameDownloader {

	public retry = 0
	public state: "notBegin" | "notFinish" | "ok" | "fail" = "notBegin"
	public data: any

	constructor(public url: string, public onComplete: Function) { }

	async start() {
		this.state = "notFinish"
		const ok = await this.pipe()
		if (ok) {
			this.state = "ok"
		} else {
			this.state = "fail"
		}
	}

	private async pipe() {
		for (let i = 0; i < 5; i++) {
			try {
				this.data = await GHttp.requestAsync(this.url + `?${Date.now()}`, null, { requestType: "GET" })
				this.onComplete();
				return true
			} catch {
				this.retry++
			}
		}
		return false
	}

}