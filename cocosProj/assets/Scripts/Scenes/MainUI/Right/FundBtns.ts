
import GameDataManager from "../../../DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../../DataManager/GameSimpleDataCacheManager";
import FundHelper from "../../../DataManager/Pack/FundHelper";
import { CLICKLOCK } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import { FundConfigTbl } from "../../../tblDataManager/FundConfigTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import Loader from "../../../Utils/Loader";
import UIHelper from "../../../Utils/UIHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FundBtns extends BaseComp {

    @property(cc.Node)
    btnContainer: cc.Node = null;

    @property(cc.Prefab)
    btnPrefab: cc.Prefab = null;

    private btnMap: Map<number, cc.Node> = new Map();
    //动态生成基金相关的入口按钮，功能已转移至mainUI
    start() {
        return;
        if (!HandsomeMiniGameSDK.isShowPay) return;
        const allFundConfigTbl: FundConfigTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundConfigTbl());
        allFundConfigTbl.forEach(tbl => {
            const btn = cc.instantiate(this.btnPrefab);
            this.btnMap.set(tbl.packageId, btn);
            this.btnContainer.addChild(btn);
            Loader.loadMainEntranceImgWithPromise(tbl.EntranceImg, (err, sf) => {
                if (err) console.log(err);
                if (sf) {
                    btn.getComponent(cc.Sprite).spriteFrame = sf;
                }
            });

            UIHelper.bindButtonHandler(btn.addComponent(cc.Button), this.node, "FundBtns", "handleClick", tbl.packageId.toString());
        })
        this.schedule(() => {
            this.checkShow();
        }, 20);
        this.checkShow();
    }

    checkShow() {
        this.btnMap.forEach((btn, id) => {
            btn.active = FundHelper.s_instance.isShowFund(id);
            let exist = FundHelper.s_instance.existRewardCanRecv(id)
            btn.getChildByName('redTip').active = exist && !GameSimpleDataCacheManager.s_instance.getLoginCacheValue(id.toString())
        })
    }

    @CLICKLOCK(0.1)
    handleClick(event: cc.Event, data: string) {
        const fundId = Number(data);
        WindowHelper.s_instance.openWnd("CommonFund", null, [fundId]);
        this.btnMap.forEach((btn, id) => {
            if (id === fundId) {
                btn.getChildByName('redTip').active = false
            }
        })
        GameSimpleDataCacheManager.s_instance.setLoginCacheValue(fundId.toString(), true)
    }
}
