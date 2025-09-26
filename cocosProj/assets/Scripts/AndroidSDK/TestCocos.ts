import ASCAd from "./ASCAd";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TestCocos extends cc.Component {

    // 订单id
    orderId: string = "orderId";
    // 商品id
    propId: string = "propId";



    onLoad() {
        ASCAd.getInstance().initAd();
    }


    getChannelId() {
        console.log("getChannelId:", ASCAd.getInstance().getChannelId());
    }


    showBanner() {
        ASCAd.getInstance().showBanner();
    }
    hideBanner() {
        ASCAd.getInstance().hideBanner();
    }


    showInters() {
        ASCAd.getInstance().getIntersFlag() && ASCAd.getInstance().showInters();
    }


    showVideo() {
        ASCAd.getInstance().getVideoFlag() && ASCAd.getInstance().showVideo((isEnd) => {
            // 播放完成
            if (isEnd) {
                console.log("视频广告播放完成,下发奖励");
            }
            // 未播放完成
            else {
                console.log("视频广告未播放完成");
            }
        });
    }


    // 安卓无法调整原生大图大小和位置
    showNativeImage() {
        ASCAd.getInstance().getNativeImageFlag() && ASCAd.getInstance().showNativeImage(0, 0, 0, 0);
    }
    hideNativeImage() {
        ASCAd.getInstance().hideNativeImage();
    }


    reportNativeAdClick() {
        ASCAd.getInstance().reportNativeAdClick("adId");
    }


    phoneVibrate() {
        ASCAd.getInstance().phoneVibrate("long");
    }


    showVideoInters() {
        ASCAd.getInstance().getVideoIntersFlag() && ASCAd.getInstance().showVideoInters(() => {
            console.log("恢复游戏声音等操作");
        });
    }


    exitTheGame() {
        ASCAd.getInstance().exitTheGame();
    }


    reportAnalytics() {
        ASCAd.getInstance().reportAnalytics("eventId", { "key": "value" });
    }


    // 能否展示oppo超休闲（首页更多游戏按钮） true则展示 false则不展示
    getOPPOShowMoreGameFlag() {
        ASCAd.getInstance().getOPPOShowMoreGameFlag();
    }
    // 按钮绑定事件,同上面一起使用
    showOPPOMoreGame() {
        ASCAd.getInstance().showOPPOMoreGame();
    }


    buyProps() {
        ASCAd.getInstance().buyProps("1.00", "商品id", "商品名", (paySucc, orderId, propId) => {
            console.log("支付成功?", paySucc);
            console.log("订单id：", orderId);
            console.log("商品id：", propId);
            this.orderId = orderId;
            this.propId = propId;
            if (paySucc) {
                this.payComplete();
            }
        });
    }
    payComplete() {
        ASCAd.getInstance().payComplete(this.orderId);
    }

}
