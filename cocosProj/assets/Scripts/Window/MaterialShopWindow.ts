import MaterialShopNewListItem from "../../Scripts/Components/UI/MaterialShop/MaterialShopNewListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EnemyManager from "../../Scripts/DataManager/EnemyManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MaterialShopManager from "../../Scripts/DataManager/MaterialShopManager";
import MineAndRaceShopManager from "../../Scripts/DataManager/MineAndRaceShopManager";
import MissionManager from "../../Scripts/DataManager/MissionManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SkinManager from "../../Scripts/DataManager/SkinManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper from "../../Scripts/Helper/ArenaNetWorkHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MaterialShopWindow")
export default class MaterialShopWindow extends BaseWindow {

    @property(cc.Label)
    remainCountLbl: cc.Label = null;

    @property(cc.Label)
    refreshTimeLbl: cc.Label = null;

    @property(cc.Node)
    refreshNode: cc.Node = null;

    @property(cc.Label)
    titleName: cc.Label = null;

    @property(cc.Node)
    moneyNode: cc.Node = null;

    @property(cc.Label)
    moneyLabel: cc.Label = null;

    @property([cc.SpriteFrame])
    priceTypeImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    priceTypeIconSp: cc.Sprite = null;

    @property(cc.Node)
    ToggleNode: cc.Node = null;

    @property(cc.Node)
    refLabelNode: cc.Node = null;

    @property(cc.Prefab)
    MaterialShopNewListItem: cc.Prefab = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.ScrollView) scrollViewNode: cc.ScrollView = null;

    private curToggle: number = 0;
    private toggleMax: number = 0;

    onShown(args?: any[]) {
        this.curToggle = 0

        this.checkIsUnLock()

        if (args && args[0]) {
            if (!this.ToggleNode.children[args[0]].active) {
                return
            }
            this.curToggle = args[0];
            this.scrollViewNode.scrollTo(cc.v2(1, 0), 0);
            let toggle = this.ToggleNode.children[args[0]].getComponent(cc.Toggle);
            toggle.isChecked = true;
            this.onChangeToggle(toggle, args[0]);
            return;
        }
        this.updateBianLian()
    }

    checkIsUnLock() {
        const tabl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(GameDef.SystemUnlockId.Enemy);
        const isUnlock = MissionManager.s_instance.isMissionComplete(tabl.MissionId[0]);
        this.ToggleNode.children[3].active = isUnlock;

        const isArena = ArenaNetWorkHelper.checkIsUnLock();
        this.ToggleNode.children[4].active = isArena;

        const isGlobalScence = SkinManager.s_instance.checkIsGlobalScenceUnLock();
        this.ToggleNode.children[5].active = isGlobalScence;

        this.toggleMax = 3;

        if (isUnlock) {
            this.toggleMax += 1;
        }

        if (isGlobalScence) {
            this.toggleMax += 1;
        }

        if (isArena) {
            this.toggleMax += 1;
        }

        if (this.toggleMax == 3) {
            this.ToggleNode.getComponent(cc.Layout).spacingX = 110;
        }

        if (this.toggleMax == 4) {
            this.ToggleNode.getComponent(cc.Layout).spacingX = 15;
        }

        if (this.toggleMax == 5 || this.toggleMax == 6) {
            this.ToggleNode.getComponent(cc.Layout).spacingX = -35;
        }
        this.ToggleNode.getComponent(cc.Layout).updateLayout();
    }

    updateBianLian() {
        this.refLabelNode.active = false;
        this.moneyNode.active = false;
        this.refreshNode.active = true;
        for (let i = 0; i < 5; i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "item");
        }
        this.refMaterialShop();
        this.schedule(this.refTime, 1);
    }

    onHide() {

    }

    @message(EventName.refMaterialShop)
    refMaterialShop() {
        const data = MaterialShopManager.s_instance.getShopData();
        this.remainCountLbl.string = `${MultilingualAllCode.GameDef.MaterialShop.freeFresh} ??value1==${data.freeFresh + PropertyManager.s_instance.get("FreeVideoConfig").ShopFreeUpdate + ""} &&value2==${GameDef.MaterialShopConst.freeFreshCount + GameDef.FreeVideoConfig.ShopFreeUpdate + ""}`
        this.refTime();
    }

    refTime() {
        let data = MaterialShopManager.s_instance.getShopData();
        if (data.nextRefreshTime <= Date.now()) {
            MaterialShopManager.s_instance.checkRefresh();
        } else {
            this.refreshTimeLbl.string = DateTool.formatMillisecondTohhmmss(data.nextRefreshTime - Date.now());
        }
    }

    onRefreshBtnClick() {
        let data = MaterialShopManager.s_instance.getShopData();
        if (data.freeFresh > 0) {
            MaterialShopManager.s_instance.RefreshItems();
        } else if (PropertyManager.s_instance.get("FreeVideoConfig").ShopFreeUpdate > 0) {
            let data = PropertyManager.s_instance.get("FreeVideoConfig");
            data.ShopFreeUpdate -= 1;
            PropertyManager.s_instance.set("FreeVideoConfig", data);
            MaterialShopManager.s_instance.RefreshItems();
        } else {
            WindowHelper.s_instance.openWnd("MaterialShopRefreshConfirm");
        }
    }


    @message([EventName.refStorage])
    updateRefStorage() {
        let goodId = 30016;
        if (this.curToggle === 1) {
            goodId = 30016;
        } else if (this.curToggle === 2) {
            goodId = 30015;
        } else if (this.curToggle === 3) {
            goodId = EnemyManager.s_instance.getScoreType().attack;
        } else if (this.curToggle === 4) {
            goodId = 30034;
        } else if (this.curToggle === 5) {
            goodId = 30075;
        } else if (this.curToggle === 6) {
            goodId = 30083;
        }
        let sum = KnapsackManager.s_instance.getGoodsById(goodId);
        this.moneyLabel.string = sum + "";
    }

    getList(i) {
        return [(i + 1) * 3 - 3, (i + 1) * 3 - 2, (i + 1) * 3 - 1]
    }

    updateJingsu() {
        this.refLabelNode.active = true;
        this.moneyNode.active = true;
        this.updateRefStorage();
        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[0];
        let shopType = MineAndRaceShopManager.s_instance.getShopType();
        const ItemCount = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceShopTbl()).length
        for (let i = 0; i < this.getLengthByNum(ItemCount); i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "shop", shopType.Race);
        }
    }

    updateWakuang() {
        this.refLabelNode.active = true;
        this.moneyNode.active = true;
        this.updateRefStorage();
        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[1];
        let shopType = MineAndRaceShopManager.s_instance.getShopType();
        const ItemCount = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMineShopTbl()).length
        for (let i = 0; i < this.getLengthByNum(ItemCount); i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "shop", shopType.Mine);
        }
    }

    updateEnemy() {
        this.moneyNode.active = true;
        this.updateRefStorage();
        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[2];
        const ItemCount = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEnemyShopTbl()).length
        for (let i = 0; i < this.getLengthByNum(ItemCount); i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "enemy");
        }
    }

    updateArena() {
        this.refLabelNode.active = true;
        this.moneyNode.active = true;
        this.updateRefStorage();
        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[3];
        let shopType = MineAndRaceShopManager.s_instance.getShopType();
        const ItemCount = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllAreanaShopTbl()).length
        for (let i = 0; i < this.getLengthByNum(ItemCount); i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "shop", shopType.Arena);
        }
    }

    updateSkin() {
        this.moneyNode.active = true;
        this.updateRefStorage();
        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[4];
        const ItemCount = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllLuckySpinshopTbl()).length
        for (let i = 0; i < this.getLengthByNum(ItemCount); i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "LuckySpin");
        }
    }
    updatePeakArena() {
        this.refLabelNode.active = true;
        this.moneyNode.active = true;
        this.updateRefStorage();
        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[5];
        let shopType = MineAndRaceShopManager.s_instance.getShopType();
        const ItemCount = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllPeakArenaShopTbl()).length
        for (let i = 0; i < this.getLengthByNum(ItemCount); i++) {
            const node = cc.instantiate(this.MaterialShopNewListItem);
            this.contentNode.addChild(node);
            node.getComponent(MaterialShopNewListItem).init(this.getList(i), "shop", shopType.PeakArena);
        }
    }
    getLengthByNum(ItemCount) {
        let length = 0;
        let val = ItemCount / 3;
        if (val > 0 && ItemCount % 3 == 0) {
            length = val;
        }
        if (val == 0 && ItemCount % 3 > 0) {
            length = 1;
        }
        if (val > 0 && ItemCount % 3 > 0) {
            length = val + 1;
            return length - 1;
        }
        return length;
    }

    onRightBtn() {
        return;
        this.curToggle += 1;
        if (this.curToggle > this.toggleMax - 1) {
            this.curToggle = 0;
        }

        let value = 1 / this.toggleMax * this.curToggle;
        this.scrollViewNode.scrollTo(cc.v2(value, 0), 0.1);

        let toggle = this.ToggleNode.children[this.curToggle].getComponent(cc.Toggle);
        toggle.isChecked = true;
        this.onChangeToggle(toggle, this.curToggle);
    }

    onLeftbtn() {
        return;
        this.curToggle -= 1;
        if (this.curToggle < 0) {
            this.curToggle = this.toggleMax - 1;
        }
        let value = 1 / this.toggleMax * this.curToggle;
        this.scrollViewNode.scrollTo(cc.v2(value, 0), 0.1);
        let toggle = this.ToggleNode.children[this.curToggle].getComponent(cc.Toggle);
        toggle.isChecked = true;
        this.onChangeToggle(toggle, this.curToggle);
    }

    onChangeToggle(toggle: cc.Toggle, data) {
        let curData = Number(data);
        this.curToggle = curData;
        this.unschedule(this.refTime);
        this.refreshNode.active = false;
        this.moneyNode.active = false;
        this.refLabelNode.active = false;
        this.contentNode.removeAllChildren();
        switch (curData) {
            case 0:
                this.updateBianLian();
                break;
            case 1:
                this.updateJingsu();
                break;
            case 2:
                this.updateWakuang();
                break;
            case 3:
                this.updateEnemy();
                break;
            case 4:
                this.updateArena();
                break;
            case 5:
                this.updateSkin();
                break;
            case 6:
                this.updatePeakArena()
                break;
            default:
                break;
        }
    }

}
