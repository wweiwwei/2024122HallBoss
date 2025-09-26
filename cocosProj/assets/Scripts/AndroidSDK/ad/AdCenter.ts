import { sdkVersionConfig } from "../SDKVersionConfig";
import AndroidAd from "./AndroidAd";

/**
 * 广告中心类
 */
export default class AdCenter {
    private static instance: AdCenter;

    /**
     * AdCenter 单例
     */
    public static getInstance(): AdCenter {
        if (!AdCenter.instance) {
            AdCenter.instance = new AdCenter();
        }
        return AdCenter.instance;
    }


    /**
     * 广告工厂对象
     */
    adFactory = null;


    constructor() {
        this.adFactory = new AndroidAd();
    }


    initAd() {
        console.log("MARSDK", "AndroidSDK", "initAd");
        console.log("MARSDK", "AndroidSDK", "sdkVersion:", sdkVersionConfig.sdkVersion);
    }

    getChannelId() {
        return this.adFactory.getChannelId();
    }

    login(callback) {
        this.adFactory.login(callback);
    }

    showBanner() {
        this.adFactory.showBanner();
    }

    hideBanner() {
        this.adFactory.hideBanner();
    }

    getIntersFlag() {
        return this.adFactory.getIntersFlag();
    }

    showInters() {
        this.adFactory.showInters();
    }

    getVideoFlag() {
        return this.adFactory.getVideoFlag();
    }

    showVideo(callback, reason?) {
        this.adFactory.showVideo(callback, reason);
    }

    getNativeImageFlag() {
        return this.adFactory.getNativeImageFlag();
    }

    showNativeImage(width, height, x, y) {
        this.adFactory.showNativeImage(width, height, x, y);
    }

    hideNativeImage() {
        this.adFactory.hideNativeImage();
    }

    reportNativeAdClick(adId) {
        this.adFactory.reportNativeAdClick(adId);
    }

    phoneVibrate(type) {
        this.adFactory.phoneVibrate(type);
    }

    getVideoIntersFlag() {
        return this.adFactory.getVideoIntersFlag();
    }

    showVideoInters(callback) {
        this.adFactory.showVideoInters(callback);
    }

    exitTheGame() {
        this.adFactory.exitTheGame();
    }

    reportAnalytics(params, data) {
        this.adFactory.reportAnalytics(params, data);
    }

    getOPPOShowMoreGameFlag() {
        return this.adFactory.getOPPOShowMoreGameFlag();
    }

    showOPPOMoreGame() {
        this.adFactory.showOPPOMoreGame();
    }

    openProtocol() {
        this.adFactory.openProtocol();
    }

    buyProps(money: string, propId: string, propName: string, callback: Function) {
        this.adFactory.buyProps(money, propId, propName, callback);
    }

    payComplete(orderId) {
        this.adFactory.payComplete(orderId);
    }
}
