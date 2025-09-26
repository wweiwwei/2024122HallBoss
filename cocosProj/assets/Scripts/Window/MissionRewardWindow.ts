import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MissionRewardWindow")
export default class MissionRewardWindow extends BaseWindow {

    @property([cc.SpriteFrame])
    numberImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    levelLeftSp: cc.Sprite = null;

    @property(cc.Sprite)
    levelRightSp: cc.Sprite = null;

    @property(cc.Node)
    rewardContent: cc.Node = null;

    @property(cc.Prefab)
    ListItemPrefab: cc.Prefab = null;

    onShown(args?: any[]) {
        // const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(args[0]);
        // tbl.UnlockFacilityId.forEach(id=>{
        //     if(!id)return;
        //     const item = cc.instantiate(this.ListItemPrefab);
        //     item.getComponent(KnapsackListItem).init(id,1);
        //     this.rewardContent.addChild(item);
        // })

        // tbl.UnlockEmployee.forEach(id=>{
        //     if(!id)return;
        //     // Todo 角色Id
        // })
    }

    onHide() {
        // DialogueHelper.s_instance.levelUp();
    }

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc()
        }
    }

    // setLv(lv:number){
    //     if(lv<10){
    //         this.levelLeftSp.node.x = 0;
    //         this.levelLeftSp.spriteFrame = this.numberImg[lv];
    //         this.levelRightSp.node.active = false;
    //     }else{
    //         this.levelLeftSp.spriteFrame = this.numberImg[Math.floor(lv/10)];
    //         this.levelRightSp.spriteFrame = this.numberImg[lv%10];
    //     }
    // }

}
