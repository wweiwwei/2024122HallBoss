import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import FundHelper from "../../Scripts/DataManager/Pack/FundHelper";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import { FundConfigTbl } from "../../Scripts/tblDataManager/FundConfigTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Loader from "../../Scripts/Utils/Loader";
import PropertyManager from "../DataManager/PropertyManager";
import CommonFundWindow from "./Fund/CommonFundWindow";
import FundWindow from "./FundWindow";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/CombineFundWindow")
export default class CombineFundWindow extends BaseWindow {
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) fundPrefab: cc.Prefab = null;
    @property(cc.Prefab) commonFundPrefab: cc.Prefab = null;
    @property(cc.Node) toggleContent: cc.Node = null;
    @property(cc.Node) togglePrefabNode: cc.Node = null;

    private toggleMap: Map<string, cc.Toggle> = new Map();
    private curWinName: string = '';
    private firstOpenName: string = '2220'
    private cb_close: Function = null;
    onShown(args) {//(args?: []) {
        console.log("args =", args)
        // this.firstOpenName = args
        if (!this.toggleMap.has('Fund')) {//这个是常驻基金
            const toggleNode = cc.instantiate(this.togglePrefabNode);
            this.toggleMap.set('Fund', toggleNode.getComponent(cc.Toggle));
            this.toggleContent.addChild(toggleNode, undefined, `Fund`);
            const handler = new cc.Component.EventHandler();
            handler.handler = 'onToggleWindow';
            handler.target = this.node;
            handler.component = 'CombineFundWindow';
            handler.customEventData = 'Fund';
            toggleNode.getComponent(cc.Toggle).clickEvents.push(handler);
        }
        if (PropertyManager.s_instance.get("isFundCharge") !== 1) {
            this.toggleMap.get('Fund').node.active = false;
        }

        //动态生成的基金
        const allFundConfigTbl: FundConfigTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundConfigTbl());
        allFundConfigTbl.forEach(tbl => {
            if (!this.toggleMap.has(tbl.packageId.toString())) {
                const toggleNode = cc.instantiate(this.togglePrefabNode);
                this.toggleMap.set(tbl.packageId.toString(), toggleNode.getComponent(cc.Toggle));
                this.toggleContent.addChild(toggleNode, undefined, `Fund${tbl.packageId}`);
                Loader.loadRes('resources/Textures/Dialog/NeoShop/' + tbl.ToggleImg, cc.SpriteFrame, (img: cc.SpriteFrame) => {
                    toggleNode.getChildByName('Background').getComponent(cc.Sprite).spriteFrame = img
                    toggleNode.getChildByName('name').getComponent(cc.Label).string = tbl.FundName
                })
                const handler = new cc.Component.EventHandler();
                handler.handler = 'onToggleWindow';
                handler.target = this.node;
                handler.component = 'CombineFundWindow';
                handler.customEventData = tbl.packageId.toString();
                toggleNode.getComponent(cc.Toggle).clickEvents.push(handler);
            }
        })

        this.toggleMap.forEach((toggle, id) => {
            console.log("combneFund this.toggleMap id =", id)
            let state = { bshow: false, btip: false }
            if (id === 'Fund') {
                state = WindowsStateCheckHelper.s_instance.getWindowsState(id)
            } else {
                state = { bshow: FundHelper.s_instance.isShowFund(Number(id)), btip: FundHelper.s_instance.existRewardCanRecv(Number(id)) }//&& !GameSimpleDataCacheManager.s_instance.getLoginCacheValue(id.toString()) }//记录只显示一次
            }
            toggle.node.active = state.bshow
            toggle.node.getChildByName('redTip').active = state.btip
        })

        if (FundHelper.s_instance.isShowFund(Number("2220")))//熊猫花花
            this.onToggleWindow(null, '2220')
        else {
            this.onToggleWindow(null, 'Fund')
        }

        this.schedule(this.updateRedTip, 2, cc.macro.REPEAT_FOREVER);
    }
    onHide() {
    }
    onToggleWindow(_: any, winName: string) {
        console.log(!(this.toggleMap.has(winName) + "*   *" + this.toggleMap.get(winName).node.active))
        if (!(this.toggleMap.has(winName) && this.toggleMap.get(winName).node.active)) {
            console.log("onToggleWindow return")
            return;
        }
        this.curWinName = winName
        this.content.removeAllChildren()
        if (winName === 'Fund') {
            let win = cc.instantiate(this.fundPrefab).getComponent(FundWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            win.node.parent = this.content
            win.onShown();
            win.show(() => { });
        } else {
            let win = cc.instantiate(this.commonFundPrefab).getComponent(CommonFundWindow)
            win.setCloseCallBack(this.onClose.bind(this))
            win.node.parent = this.content
            win.onShown([Number(winName)]);
            win.show(() => { });
            GameSimpleDataCacheManager.s_instance.setLoginCacheValue(winName, true)
        }
        this.toggleMap.get(this.curWinName).check()
    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'CombineFundWindow')
        }
    }
    updateRedTip() {
        this.toggleMap.forEach((toggle, id) => {
            let state = { bshow: false, btip: false }
            if (id === 'Fund') {
                state = WindowsStateCheckHelper.s_instance.getWindowsState(id)
            } else {
                state = { bshow: FundHelper.s_instance.isShowFund(Number(id)), btip: FundHelper.s_instance.existRewardCanRecv(Number(id)) && !GameSimpleDataCacheManager.s_instance.getLoginCacheValue(id.toString()) }
            }
            // toggle.node.active = state.bshow
            toggle.node.getChildByName('redTip').active = state.btip
        })
    }
}
