import EventName from "../../Config/EventName";
import ChargeManager from "../../DataManager/Pack/ChargeManager";
import GameActivityHelper from "../../DataManager/Pack/GameActivityHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import ArrayTool from "../../Utils/ArrayTool";
import Global from "../../Utils/Global";

export default class SdkShared {
    static AppClass = "org/cocos2dx/javascript/HandsomeAppActivity";
    /** 原生层sdk名称 */
    static getSdkName(): string {
        try {
            return jsb.reflection.callStaticMethod(this.AppClass, "getSdkName", "()Ljava/lang/String;")
        } catch (e) {
            console.log("get sdk name fail", e);
            return null;
        }
    }

    private static titleClickTime = 0
    /** 启动logWindow */
    static registerLogWindow() {
        if (!LoadingScene) return;
        LoadingScene.node.on(cc.Node.EventType.TOUCH_END, () => {
            this.titleClickTime += 1;
            if (this.titleClickTime >= 3) {
                WindowHelper.s_instance.openWnd("LogWindow", null, [Global.s_instance.loadingLog]);
            }
        })
    }

    static androidVibrate() {
        jsb.reflection.callStaticMethod(this.AppClass, "Vibrator", "()V");
    }
    static androidSetClipData(str: string) {
        jsb.reflection.callStaticMethod(
            this.AppClass,
            "setClipData",
            "(Ljava/lang/String;)V",
            str
        );
    }

    static getPackageName(): string {
        const packName = jsb.reflection.callStaticMethod(this.AppClass, "getPackName", "()Ljava/lang/String;");
        console.log("js jsb pack name: ", packName)
        return packName
    }

    static getVersionName(): string {
        return jsb.reflection.callStaticMethod(this.AppClass, "getVersionName", "()Ljava/lang/String;");
    }

    private static intervalId: number = 0;
    private static countDown: number = 300;
    /** 确认订单轮询 */
    static chargeConfirmPolling(stamp = 0) {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = 0;
            this.countDown = 300;
        }
        this.intervalId = setInterval(() => {
            GameActivityHelper.s_instance.refreshInfo(() => {
                if (ChargeManager.s_instance.checkOrder(stamp)) {
                    clearInterval(this.intervalId);
                } else {
                    this.countDown--;
                    if (this.countDown <= 0) {
                        clearInterval(this.intervalId);
                        this.intervalId = 0;
                    }
                }
            })
        }, 1000)
    }
    /** 确认订单 */
    static chargeConfirm(stamp: number, tip: boolean) {
        GameActivityHelper.s_instance.refreshInfo(() => {
            const hasOrder = ChargeManager.s_instance.checkOrder(stamp);
            if (!hasOrder && tip) {
                ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unfind);
            }
        })
    }

    private static adRewardVideo: any = null;
    private static adRewardVideoSuccessFunc = null;
    private static adRewardVideoFailFunc = null;
    private static adUnitId: string = "";

    static miniGameinitRewardVideo(adUnitId?: string) {
        if (adUnitId) this.adUnitId = adUnitId;
        if (!this.adRewardVideo) {
            if (cc.sys.platform === cc.sys.WECHAT_GAME) {
                //@ts-ignore
                this.adRewardVideo = wx.createRewardedVideoAd({
                    adUnitId: this.adUnitId,
                });
            } else if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
                //@ts-ignore
                this.adRewardVideo = tt.createRewardedVideoAd({
                    adUnitId: this.adUnitId,
                });
            }

            this.adRewardVideo.onError((err) => {
                console.log("初始化报错", err);
            });

            this.adRewardVideo.onClose((res) => {
                console.log("视频播放完成");

                if (res && res.isEnded) {
                    if (this.adRewardVideoSuccessFunc) this.adRewardVideoSuccessFunc();
                } else {
                    if (this.adRewardVideoFailFunc) this.adRewardVideoFailFunc();
                }
                this.adRewardVideoSuccessFunc = null;
                this.adRewardVideoFailFunc = null;
                this.adRewardVideo.load();
                // SoundTool.playMusic(GameDef.SoundBgm, true);
            });

            //最佳实践
            this.adRewardVideo.onLoad(() => {
                console.log("广告加载完成");
            });
            this.adRewardVideo.load();
        }
    }

    static miniGameshowRewardVideo(videoType: string) {
        return new Promise<void>((resolve, reject) => {
            let port: any = null;
            if (cc.sys.platform === cc.sys.WECHAT_GAME) {
                //@ts-ignore
                port = wx;
            } else if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
                //@ts-ignore
                port = tt;
            }
            if (!this.adRewardVideo) {
                this.miniGameinitRewardVideo();
                port.showToast({
                    title: "广告组件出现问题,请重新点击",
                    duration: 2000,
                    icon: "none",
                });
                return;
            }
            this.adRewardVideoSuccessFunc = () => {
                resolve();
                GSDK.onEvent(`showVedioSuc`, { Type: videoType });
            };
            this.adRewardVideoFailFunc = () => {
                reject();
                GSDK.onEvent(EventName.Event_ShowVedioFailed, { Type: videoType });
            };
            GSDK.onEvent(`showVedio`, { Type: videoType });
            this.adRewardVideo
                .show()
                .then(() => {
                    console.log("广告显示成功");
                })
                .catch((err) => {
                    console.log("广告组件出现问题", err);
                    // if (SDKManager.failFunc) SDKManager.failFunc();
                    //@ts-ignore
                    port.showToast({
                        title: "广告组件出现问题,正在重新加载",
                        duration: 2000,
                        icon: "none",
                    });
                    // 可以手动加载一次
                    this.adRewardVideo.load().then(() => {
                        console.log("手动加载成功");
                        // 加载成功后需要再显示广告
                        return this.adRewardVideo.show();
                    });
                });
        });
    }

    private static imgUrl: string = "";
    private static shareString: string = "";
    static registWxShareFunc() {
        this.shareDataFunction();
        //@ts-ignore
        wx.onShareAppMessage(() => {
            const _promise = new Promise((resolve) => {
                this.shareDataFunction();
                setTimeout(() => {
                    resolve({
                        title: this.shareString,
                        imageUrl: this.imgUrl,
                    });
                }, 2000);
            });
            let share = {
                title: this.shareString,
                imageUrl: this.imgUrl,
                _promise,
            };
            //@ts-ignore
            let data = wx.uma.trackShare(share);
            return data;
        });

        //@ts-ignore
        wx.onShareTimeline(() => {
            const promise = new Promise((resolve) => {
                this.shareDataFunction();
                setTimeout(() => {
                    resolve({
                        title: this.shareString,
                    });
                }, 2000);
            });
            return {
                title: "2023年入坑的第一款模拟经营。",
                promise,
            };
        });
        //@ts-ignore
        wx.showShareMenu({
            withShareTicket: true,
            menus: ["shareAppMessage", "shareTimeline"],
        });
    }

    private static shareDataFunction() {
        let number = ArrayTool.getRandomElement([1, 2]);
        if (number == 1) {
            this.imgUrl =
                "https://mmocgame.qpic.cn/wechatgame/6oQWdDaibTzMotxty7bmxloHsQw8uaTlpiaDu9ycu3Lf6FoibGDU9rSNhfIVXBhIxyX/0";
            this.shareString = "2023年我最爱的游戏！";
        } else {
            this.imgUrl =
                "https://mmocgame.qpic.cn/wechatgame/6oQWdDaibTzNd4AGjQgfYsia5Kr38l7pHDpvMoQ5rQDGxkOPfjz1UKJaa4N1rx0afn/0";
            this.shareString = "模拟经营就这味儿正！";
        }
    }
}