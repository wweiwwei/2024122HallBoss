import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import NetworkManager from "../../DataManager/NetworkManager";
import SkinManager from "../../DataManager/SkinManager";
import { message } from "../../Framework/Decorator";
import DateTool from "../../Utils/DateTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WeatherGlobalSkin extends cc.Component {
    @property(cc.Prefab) weatherPrefabas: cc.Prefab[] = []; // 按照下面数字顺序 下雨为0

    /**是否展示特效 */
    private isShowGlobalSkinEffects: boolean = false;
    private weatherArr: string[] = ["天晴", "下雨", "下雪"];
    private weatherNumber: number = null; // 当前天气
    private nextWeatherTime: number = null; // 下次更新时间戳

    /** 初始化 */
    async init() {
        // 取消所有定时器
        this.unscheduleAllCallbacks();
        this.isShowGlobalSkinEffects = SkinManager.s_instance.getData().isShowGlobalSkinEffects == 1 ? true : false;
        await this.calculateWeather();
        // 播放动画
        this.topAnimFunction();
    }

    /**计算当前天气 */
    async calculateWeather() {
        await NetworkManager.request("game/weather", null).then((res) => {
            if (res.errCode == 0) {
                console.log("res:", res);
                this.weatherNumber = res.currentWeather % this.weatherArr.length;
                this.nextWeatherTime = res.nextChangeTime;
                // 实例化当前天气
                this.instantiationWeather();
            }
        });
    }

    // 实例化天气
    async instantiationWeather() {
        // 获取是否拥有当前实例化
        let _currNode: cc.Node = cc.find("Canvas/GameScene/WeatherNode");
        if (_currNode) _currNode.destroy();
        if (!this.isShowGlobalSkinEffects) return;
        let _newNode: cc.Node = null;
        console.log("当前天气:", this.weatherArr[this.weatherNumber]);
        switch (this.weatherArr[this.weatherNumber]) {
            case "天晴":
                _newNode = null;
                return;
            case "下雨":
                _newNode = cc.instantiate(this.weatherPrefabas[0]);
                break;
            case "下雪":
                _newNode = cc.instantiate(this.weatherPrefabas[1]);
                break;
        }
        _newNode.name = "WeatherNode";
        _newNode.position = cc.v2();
        _newNode.parent = cc.find("Canvas/GameScene");
    }

    @message(EventName.caluculateNextWeather)
    caluculateNextWeather() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        if (nowTime >= this.nextWeatherTime) {
            this.calculateWeather();
        }
    }
    
    topAnimFunction() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        // 求余
        let _getTodayRemainTime = DateTool.getDayTime(nowTime);
        let _lastTime = _getTodayRemainTime % 28800000;
        // 设置时间
        let anim = this.getComponent(cc.Animation);
        let animState = null
        if (SkinManager.s_instance.getGlobalSkin().id == 30077)
            animState = anim.play('DayandNight_Ani');
        else if (SkinManager.s_instance.getGlobalSkin().id == 30089) {
            animState = anim.play('ChineseDayandNight_Ani');
        }
        else if (SkinManager.s_instance.getGlobalSkin().id == 30111) {
            animState = anim.play('MoonRabbit_DayandNight_Ani');
        }
        anim.setCurrentTime((60 / 28800000) * _lastTime);
        let speed = 60 / (8 * 60 * 60); //速度
        animState.speed = speed;
    }

    protected onDisable(): void {
        let _currNode: cc.Node = cc.find("Canvas/GameScene/WeatherNode");
        if (_currNode) _currNode.destroy();
    }

}
