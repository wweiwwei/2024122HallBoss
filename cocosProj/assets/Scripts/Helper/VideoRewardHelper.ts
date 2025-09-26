import EventName from "../Config/EventName";
import GameDataManager from "../DataManager/GameDataManager";
import PropertyManager from "../DataManager/PropertyManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { VideoRewardTbl } from "../tblDataManager/VideoRewardTbl";
import ArrayTool from "../Utils/ArrayTool";

export default class VideoRewardHelper {

    private static _instance: VideoRewardHelper;

    public static get s_instance(): VideoRewardHelper {
        if (!VideoRewardHelper._instance) {
            VideoRewardHelper._instance = new VideoRewardHelper();
        }
        return VideoRewardHelper._instance;
    }

    private videoTbls: VideoRewardTbl[] = [];
    private pointTbls: VideoRewardTbl[] = [];

    constructor() {
        const tbls: VideoRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllVideoRewardTbl());
        tbls.forEach(tbl => {
            if (tbl.Video > 0) {
                this.videoTbls.push(tbl);
            } else if (tbl.Point > 0) {
                this.pointTbls.push(tbl);
            }
        })
        this.videoTbls.sort((a, b) => a.Video - b.Video);
        this.pointTbls.sort((a, b) => a.Point - b.Point);
    }

    getVideoTbls() {
        return this.videoTbls;
    }

    getPointTbls() {
        return this.pointTbls;
    }

    getVideoRewardDatas() {
        return PropertyManager.s_instance.get("rewardVideoData");
    }

    obtainVideoReward(tblId: number) {
        const data = PropertyManager.s_instance.get("rewardVideoData");
        const tbl = GameDataManager.s_instance.getConfigPool().getVideoRewardTblById(tblId);
        if (tbl.Video > 0) {
            data.VideoGet.push(tblId);
        } else if (tbl.Point > 0) {
            data.PointGet.push(tblId);
        }
        PropertyManager.s_instance.set("rewardVideoData", data);
        Dispatcher.dispatchEvent(EventName.refVideoReward);
    }

    videoAdd() {
        const data = PropertyManager.s_instance.get("rewardVideoData");
        data.point += 10;
        data.video += 1;
        data.stamp = GameDataManager.s_instance.getPerformTime();
        if (data.point > this.pointTbls[this.pointTbls.length - 1].Point) data.point = this.pointTbls[this.pointTbls.length - 1].Point;
        PropertyManager.s_instance.set("rewardVideoData", data);
        Dispatcher.dispatchEvent(EventName.refVideoReward);
    }

    getNextPointRequire() {
        return this.getCurrentPointTbl().Point;
    }

    getCurrentPointTbl() {
        const data = PropertyManager.s_instance.get("rewardVideoData");
        let finalTbl: VideoRewardTbl;
        this.pointTbls.some(tbl => {
            if (data.PointGet.indexOf(tbl.id) === -1) {
                finalTbl = tbl;
                return true;
            }
            return false;
        });
        return finalTbl ? finalTbl : this.pointTbls[this.pointTbls.length - 1];
    }

    isCompleteAllPack() {
        const data = PropertyManager.s_instance.get("rewardVideoData");
        return this.pointTbls.length === data.PointGet.length;
    }

    isShowRedDot() {//除非领完所有奖励，否则显示红点
        const data = PropertyManager.s_instance.get("rewardVideoData");
        // const canGetVideo = this.videoTbls.filter(tbl => data.video >= tbl.Video && data.VideoGet.indexOf(tbl.id) === -1);
        // const canGetPoint = this.pointTbls.filter(tbl => data.point >= tbl.Point && data.PointGet.indexOf(tbl.id) === -1);
        // return canGetPoint.length > 0 || canGetVideo.length > 0;
        return !(data.VideoGet.length === this.videoTbls.length)
    }

}
