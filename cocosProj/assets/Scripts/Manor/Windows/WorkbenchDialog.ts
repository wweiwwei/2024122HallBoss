import EventName from "../../../Scripts/Config/EventName";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { FlowerTbl } from "../../../Scripts/tblDataManager/FlowerTbl";
import { ManorMakeFormulaTbl } from "../../../Scripts/tblDataManager/ManorMakeFormulaTbl";
import { PlantUnlockTbl } from "../../../Scripts/tblDataManager/PlantUnlockTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import ManorDecorationMakeItem from "../ManorDecorationMakeItem";
import ManorMaterialItem from "../ManorMaterialItem";
import WorkbenchItem from "../WorkbenchItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WorkbenchDialog extends BaseWindow {
    @property(cc.Node) WorkbenchNode: cc.Node = null;
    @property(cc.Node) WorkbenchContent: cc.Node = null;
    @property(cc.Node) showItem: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Prefab) ManorMaterialItemPrefab: cc.Prefab = null;
    @property(cc.Node) img_topNode: cc.Node = null;

    @property(cc.Node) makeFlowerBtn: cc.Node = null;
    @property(cc.Prefab) manorDecoMakePrefab: cc.Prefab = null
    @property(cc.Node) deocoMakeContainer: cc.Node = null
    @property(cc.Label) sumQuality: cc.Label = null
    public topArr: { tbl: FlowerTbl, itemTs: ManorMaterialItem, workItemTs: WorkbenchItem }[] = [];
    onShown(args?: any[]) {
        this.WorkbenchNode.opacity = 0

    }

    onHide() {

    }

    ruleHandle() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["ManorMake"])
    }

    onToggle(e, data: string) {
        const page = Number(data)
        if (page === this.page) return
        this.page = page
        this.refresh()
    }

    private page = 0

    // 刷新制作界面
    @message(EventName.refManorMake)
    refresh() {
        this.makeFlowerBtn.active = this.page === 0
        this.img_topNode.active = this.page === 0
        this.topArr = []
        this.img_topNode.removeAllChildren();
        this.WorkbenchContent.removeAllChildren();
        if (this.page === 0) {
            this.refreshFlowerMake();
        } else if (this.page === 1) {
            this.refreshDecorationMake();
        }
    }

    refreshDecorationMake() {
        const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
        const decoTbls = tbls.filter(t => t.Type === 4)
        ArrayTool.groupBy(decoTbls, t => t.decorationCode).forEach(arr => {
            const node = cc.instantiate(this.manorDecoMakePrefab)
            node.parent = this.deocoMakeContainer
            const comp = node.getComponent(ManorDecorationMakeItem)
            // 找出还没制作的装饰物
            const tbl = arr.find(t => {
                const state = ManorManager.s_instance.getBuildingSatate(t.id)
                return state !== "canBuild" && state !== "hasBuild"
            })
            if (tbl) {
                comp.init(tbl.id)
            } else {
                // 全部已制作随便显示一个
                comp.init(arr[0].id)
            }
        })
    }

    refreshFlowerMake() {
        Object.keys(ManorManager.s_instance.get("flowersStorage"))
            .forEach((k, index) => {
                const id = Number(k)
                let value = ManorManager.s_instance.getManorValue(id);
                if (value && value > 0) {
                    let _fundItem = cc.instantiate(this.itemPrefab);
                    _fundItem.parent = this.WorkbenchContent;
                    _fundItem.getComponent(WorkbenchItem).init(id, index, this);
                }
            })
    }

    /**
     * 制作
     */
    @CLICKLOCK(0.2)
    makeHandle() {
        this.makeFlower()
    }

    /** 制作场景装饰 */
    makeDecoration() {

    }

    /** 制作花束 */
    makeFlower() {
        if (this.topArr.length < 3) return ToastHelper.showTip(MultilingualAllCode.Manor.flowerNotEnough);

        let bool = this.topArr.every((item) => {
            return ManorManager.s_instance.getManorValue(item.tbl.id) > 0
        })
        if (!bool) {
            ToastHelper.showTip("制作数量不足")
            this.refresh()
            return
        }

        let allQualifications = 0; // 总资质
        let colorArr: number[] = []; // 花颜色的组合
        this.topArr.forEach(m => {
            allQualifications += ArrayTool.randomInt(m.tbl.FlowerQualifications);
            colorArr.push(m.tbl.colour);
        });
        const tbls: ManorMakeFormulaTbl[] = ArrayTool.ObjectToArray(GTable.getAllManorMakeFormulaTbl());
        const group = ArrayTool.groupBy(tbls, t => t.formulaCode)
        let code: number = -1
        group.forEach(tblList => {
            const tbl = tblList[0]
            const match = tbl.MaterialArr.length === colorArr.length && tbl.MaterialArr.every((c, i) => colorArr[i] === c)
            if (match) code = tbl.formulaCode
        })
        let tbl: ManorMakeFormulaTbl
        if (code === -1) {
            // 没有配方
            const tblArr = tbls.filter(t => t.Type == 1)
            const weight = tblArr.map(t => t.allPurposeWeight)
            // 随机这个type出来
            tbl = ArrayTool.randomByWeight(tblArr, weight);
        } else {
            // 计算品质
            const tblArr = group.get(code)
            tbl = tblArr.sort((a, b) => b.Aptitudes - a.Aptitudes).find(t => t.Aptitudes <= allQualifications)
        }

        // 加入到库存
        if (tbl) {
            // 扣除
            for (let i = 0; i < this.topArr.length; i++) {
                ManorManager.s_instance.setManorValue(this.topArr[i].tbl.id, -1);
            }
            ManorManager.s_instance.addBouquet(tbl.id, allQualifications)
            this.topArr = [];
            this.refresh();
            this.img_topNode.removeAllChildren();
        } else {
            ToastHelper.showTip(MultilingualAllCode.Manor.makeFail);
        }

    }

    @CLICKLOCK(0.2)
    onHideWorkbench() {
        if (this.WorkbenchNode.y == -cc.winSize.height / 2 - 400) return;
        this.topArr = []
        this.img_topNode.removeAllChildren();
        cc.tween(this.showItem)
            .to(0.16, { scale: 1.075 }, { easing: 'sineInOut' })
            .to(0.12, { scale: 0.9 }, { easing: 'sineInOut' })
            .call(() => {
                // this.showItem.opacity = 0
                this.showItem.active = false;
            })
            .start();

        // 下拉
        cc.tween(this.WorkbenchNode)
            .to(0.1, { scaleY: 1.02 }, { easing: 'sineInOut' })
            .by(0.2, { y: -cc.winSize.height / 2 - 400 }, { easing: 'sineInOut' })
            .call(() => {
                this.WorkbenchNode.opacity = 0;
            })
            .start();
    }

    @CLICKLOCK(0.2)
    onShowWorkbench() {
        this.WorkbenchNode.scaleY = 1;
        let y = -cc.winSize.height / 2 + 300;
        if (this.WorkbenchNode.y == y) return;
        this.showItem.active = true;
        this.showItem.opacity = 0;
        this.sumQuality.string = `${LanguageTool.setLabelString('gkey_5775')}:`
        cc.tween(this.showItem)
            .call(() => {
                this.showItem.opacity = 255;
            })
            .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
            .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
            .start();

        // 上拉
        cc.tween(this.WorkbenchNode)
            .call(() => {
                this.WorkbenchNode.opacity = 255;
            })
            .to(0.2, { scaleY: 1.02, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 0.95, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 1 }, { easing: 'sineInOut' })
            .call(() => {
                this.refresh();
            })
            .start();
    }

    ManualHandle() {
        WindowHelper.s_instance.openWnd("ManualWindow", null, [{ type: 'hua' }]);
    }

    // @message(EventName.showManorMaterialItem)
    showManorMaterialItem(tbl: FlowerTbl, index: number, _workbenchItem) {
        if (this.topArr.length < 10) {
            let _node = cc.instantiate(this.ManorMaterialItemPrefab);
            _node.parent = this.img_topNode;
            _node.getComponent(ManorMaterialItem).init(tbl.Img);
            this.topArr.push({ tbl: tbl, itemTs: _node.getComponent(ManorMaterialItem), workItemTs: _workbenchItem });
            _node.getComponent(ManorMaterialItem).setNum(this.topArr.length)
            let sumMin = 0;
            let sumMax = 0;
            this.topArr.forEach(it => {
                sumMin += it.tbl.FlowerQualifications[0]
                sumMax += it.tbl.FlowerQualifications[1]
            })
            this.sumQuality.string = `${LanguageTool.setLabelString('gkey_5775')}:${sumMin}-${sumMax}`
            return true
        } else {
            this.sumQuality.string = `${LanguageTool.setLabelString('gkey_5775')}:`
            ToastHelper.showTip(MultilingualAllCode.Manor.flowerTooMany)
            return false
        }
    }

    @message(EventName.DestroyManorMaterialItem)
    DestroyManorMaterialItem(_itemTS: ManorMaterialItem) {
        for (let i = 0; i < this.topArr.length; i++) {
            let _top = this.topArr[i];
            if (_top.itemTs == _itemTS) {
                _top.itemTs.node.destroy();
                _top.workItemTs.recoverCount();
                this.topArr.splice(i, 1);
                let sumMin = 0;
                let sumMax = 0;
                this.topArr.forEach(it => {
                    sumMin += it.tbl.FlowerQualifications[0]
                    sumMax += it.tbl.FlowerQualifications[1]
                })
                this.sumQuality.string = `${LanguageTool.setLabelString('gkey_5775')}:${sumMin}-${sumMax}`
                break;
            }
        }
        this.topArr.forEach((it, i) => {
            it.itemTs.setNum(i + 1)
        })
    }



}
