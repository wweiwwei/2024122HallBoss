import AchieveMissionListItem from "../../Scripts/Components/UI/Mission/AchieveMissionListItem";
import DailyMissionListItem from "../../Scripts/Components/UI/Mission/DailyMissionListItem";
import FinalDailyMissionListItem from "../../Scripts/Components/UI/Mission/FinalDailyMissionListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { LvMissionDataHelper, MissionState } from "../../Scripts/DataManager/MissionManager";
import MissionManualManager from "../../Scripts/DataManager/MissionManualManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu("Window/MissionManualWindow")
export default class MissionManualWindow extends BaseWindow {

    @property(AchieveMissionListItem)
    achievementMissionListItem:AchieveMissionListItem = null;

    @property(cc.Prefab)
    dailyMissionItemPrefab:cc.Prefab = null;

    @property(cc.Prefab)
    finalDailyMissionItemPrefab:cc.Prefab = null;

    @property(cc.Node)
    dailyMissionContentNode:cc.Node = null;

    @property(cc.Node)
    dailyMissionBlock:cc.Node = null;

    private dailyMissionMap:Map<number,cc.Node>;

    onShown(args?: any[]) {
        this.achievementMissionListItem.init();
        const dailyMissionDatas = MissionManualManager.s_instance.getMissionManualData().dailyMission;
        this.dailyMissionMap = new Map();
        dailyMissionDatas.forEach(data=>{
            let node:cc.Node;
            const tbl = GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(data.id);
            let rewardCount = 0;
            tbl.RewardCount.forEach(count=>{
                if(count>0){
                    rewardCount+=1;
                }
            })
            if(rewardCount===1){
                node = cc.instantiate(this.dailyMissionItemPrefab);
                node.getComponent(DailyMissionListItem).init(data.id);
            }else{
                node = cc.instantiate(this.finalDailyMissionItemPrefab);
                node.getComponent(FinalDailyMissionListItem).init(data.id);
            }
            node.name = data.id.toString();
            this.dailyMissionContentNode.addChild(node);
            this.dailyMissionMap.set(data.id,node);
        })
        this.resortDailyMission();
        const dailyUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.dailyMission);
        if(dailyUnlock){
            this.dailyMissionBlock.active = false;
        }else{
            this.dailyMissionBlock.active = true;
            this.dailyMissionMap.forEach(node=>node.active=false);
        }
        // const sysTbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(GameDef.SystemUnlockId.dailyMission);
        // this.dailyMissionBlock.on(cc.Node.EventType.TOUCH_END,()=>{
        //     LvMissionDataHelper.showUnlockTip(sysTbl.MissionId[0]);
        // },this)
    }

    onHide() {

    }

    @message(EventName.refDailyMission)
    resortDailyMission(){
        const dailyUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.dailyMission);
        if(!dailyUnlock){
            return;
        }
        const dailyMissionDatas = MissionManualManager.s_instance.getMissionManualData().dailyMission;
        const finish = dailyMissionDatas.filter(data=>LvMissionDataHelper.getState(data)===MissionState.FINISH);
        const unfinish = dailyMissionDatas.filter(data=>LvMissionDataHelper.getState(data)===MissionState.UNFINISH);
        const haveGet = dailyMissionDatas.filter(data=>LvMissionDataHelper.getState(data)===MissionState.HAVE_GET);
        const sortedData = finish.concat(unfinish).concat(haveGet);
        sortedData.forEach((data,index)=>{
            const node = this.dailyMissionMap.get(data.id);
            node.zIndex = index;
        })
    }


}
