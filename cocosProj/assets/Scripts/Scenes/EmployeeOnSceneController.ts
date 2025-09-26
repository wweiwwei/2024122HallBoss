
import EmployeeOnScene from "../Components/Games/Roles/EmployeeOnScene";
import Thief from "../Components/Games/Roles/Thief";
import Rubbish from "../Components/Games/Rubbish";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import EmployeeManager, { EmployeeExp } from "../DataManager/EmployeeManager";
import { EmployeeEntity } from "../Entity/EmployeeEntity";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import Global from "../Utils/Global";
import ProbabilityTool from "../Utils/ProbabilityTool";
import RubbishController from "./RubbishController";
import ThiefController from "./ThiefController";

const { ccclass, property } = cc._decorator;

@ccclass
export default class EmployeeOnSceneController extends BaseComp {

    @property(cc.Prefab)
    EmployeeOnScenePrefab: cc.Prefab = null;

    @property(cc.Node)
    EmployeeWalkArea: cc.Node = null;

    private EmloyeeOnSceneMap: Map<number, cc.Node> = new Map();
    private CaveNodes: Array<Array<cc.Node>>;
    private inited = false;

    private employeeNode: cc.Node = null;

    @message(EventName.initEmployeeOnScene)
    initEmployeeOnScene(CaveNodes: Array<Array<cc.Node>>) {
        this.CaveNodes = CaveNodes;
        if (GameDef.SystemInclude.serverSettlement) {
            const Datas = GModel.employee.getAllEmployeeOnSceneData().list;
            if (Datas.length > 0) {
                this.employeeNode = cc.instantiate(this.EmployeeOnScenePrefab);
                this.employeeNode.position = cc.v2(10000, 10000);
            }
            Datas.forEach(data => {
                this.addEmployeeOnScene(data);
            });
            this.schedule(() => {
                this.TalkCheck();
            }, 0.1)
            this.inited = true;
            this.showEmployeeOnScene();
        } else {
            const Datas = EmployeeManager.s_instance.getAllEmployeeOnSceneData().list;
            if (Datas.length > 0) {
                this.employeeNode = cc.instantiate(this.EmployeeOnScenePrefab);
                this.employeeNode.position = cc.v2(10000, 10000);
            }
            Datas.forEach(data => {
                this.setNewEmployeeOnScene(data);
            });
            this.schedule(() => {
                this.TalkCheck();
            }, 0.1)
            this.inited = true;
            this.showEmployeeOnScene();
        }

    }

    TalkCheck() {
        const rubbishNodes = this.getComponent(RubbishController).RubbishArea.children;
        const RubbishFloorMap: Map<number, cc.Node[]> = new Map();
        rubbishNodes.forEach(node => {
            if (!RubbishFloorMap.get(Math.floor(node.y / GameDef.CaveHeight))) {
                RubbishFloorMap.set(Math.floor(node.y / GameDef.CaveHeight), []);
            }
            const list = RubbishFloorMap.get(Math.floor(node.y / GameDef.CaveHeight));
            list.push(node);
        })
        const ThiefNodes = this.getComponent(ThiefController).ThiefWalkArea.children;
        const ThiefFloorMap: Map<number, cc.Node[]> = new Map();
        ThiefNodes.forEach(node => {
            if (!ThiefFloorMap.get(Math.floor(node.y / GameDef.CaveHeight))) {
                ThiefFloorMap.set(Math.floor(node.y / GameDef.CaveHeight), []);
            }
            const list = ThiefFloorMap.get(Math.floor(node.y / GameDef.CaveHeight));
            list.push(node);
        })
        const EmployeeFloorMap: Map<number, cc.Node[]> = new Map();
        this.EmloyeeOnSceneMap.forEach(node => {
            if (!EmployeeFloorMap.get(Math.floor(node.y / GameDef.CaveHeight))) {
                EmployeeFloorMap.set(Math.floor(node.y / GameDef.CaveHeight), []);
            }
            const list = EmployeeFloorMap.get(Math.floor(node.y / GameDef.CaveHeight));
            list.push(node);
        })
        RubbishFloorMap.forEach((rubbishList, floor) => {
            rubbishList.forEach((rubbish) => {
                const employeeList = EmployeeFloorMap.get(floor);
                if (!employeeList) return;
                employeeList.forEach(employee => {
                    const distance = Math.abs(employee.x - rubbish.x);
                    if (distance < 20) {
                        const canPick = employee.getComponent(EmployeeOnScene).isCanPickRubbish() && rubbish.getComponent(Rubbish).isCanPick();
                        if (canPick) {
                            const hasPick = employee.getComponent(EmployeeOnScene).pickRubbish();
                            if (hasPick) {
                                rubbish.getComponent(Rubbish).setIsPicking();
                            }
                        }
                    }
                })
            })
        })
        ThiefFloorMap.forEach((ThiefList, floor) => {
            ThiefList.forEach((thief) => {
                const employeeList = EmployeeFloorMap.get(floor);
                if (!employeeList) return;
                employeeList.forEach(employee => {
                    const distance = Math.abs(employee.x - thief.x);
                    if (distance < 20) {
                        const canHit = employee.getComponent(EmployeeOnScene).isCanHitThief();
                        if (canHit) {
                            const hasHit = employee.getComponent(EmployeeOnScene).hitThief();
                            if (hasHit) {
                                thief.getComponent(Thief).hitByEmployee();
                            }
                        }
                    }
                })
            })
        })
        EmployeeFloorMap.forEach(nodeList => {
            if (nodeList.length > 1) {
                for (let index = 0; index < nodeList.length; index++) {
                    const node = nodeList[index];
                    for (let i = index + 1; i < nodeList.length; i++) {
                        const distance = Math.abs(node.x - nodeList[i].x);
                        if (distance < 150) {
                            const canTalk = node.getComponent(EmployeeOnScene).CanTalk() && nodeList[i].getComponent(EmployeeOnScene).CanTalk();
                            if (canTalk) {
                                const isTalk = ProbabilityTool.isHappend(GameDef.employeeOnScene.talk);
                                const needAjustDistance = distance < 50 ? true : false;
                                let turn1: boolean;
                                let turn2: boolean;
                                if (node.x > nodeList[i].x) {
                                    turn1 = false;
                                    turn2 = true;
                                } else {
                                    turn1 = false;
                                    turn2 = true;
                                }
                                const rd = Math.random() < 0.5;
                                node.getComponent(EmployeeOnScene).Talk(isTalk, needAjustDistance, turn1, rd);
                                nodeList[i].getComponent(EmployeeOnScene).Talk(isTalk, needAjustDistance, turn2, !rd);

                            }
                        }
                    }
                }
            }
        })


    }

    @message(EventName.refEmployeeOnScence)
    refEmployeeOnScene(testGoToDormitory = false, TestUniqueId?: number) {
        if (!this.inited) return;
        if (GameDef.SystemInclude.serverSettlement) {
            const Datas = GModel.employee.getAllEmployeeOnSceneData();
            const map = Datas.map;
            const list = Datas.list;
            // 新增
            list.forEach(data => {
                if (!this.EmloyeeOnSceneMap.get(data.uniqueId)) {
                    this.addEmployeeOnScene(data);
                }
            })
            // 减少
            this.EmloyeeOnSceneMap.forEach((node, uniqueId) => {
                if (!map.get(uniqueId)) {
                    node.destroy();
                    this.EmloyeeOnSceneMap.delete(uniqueId);
                }
            })
            if (testGoToDormitory) {
                const node = this.EmloyeeOnSceneMap.get(TestUniqueId);
                if (node) {
                    node.getComponent(EmployeeOnScene).goToUnderground();
                }
            }
        } else {
            const Datas = EmployeeManager.s_instance.getAllEmployeeOnSceneData();
            const map = Datas.map;
            const list = Datas.list;
            // 新增
            list.forEach(data => {
                if (!this.EmloyeeOnSceneMap.get(data.getUniqueId())) {
                    this.setNewEmployeeOnScene(data);
                }
            })
            // 减少
            this.EmloyeeOnSceneMap.forEach((node, uniqueId) => {
                if (!map.get(uniqueId)) {
                    node.destroy();
                    this.EmloyeeOnSceneMap.delete(uniqueId);
                }
            })
            if (testGoToDormitory) {
                const node = this.EmloyeeOnSceneMap.get(TestUniqueId);
                if (node) {
                    node.getComponent(EmployeeOnScene).goToUnderground();
                }
            }
        }

    }

    setNewEmployeeOnScene(data: EmployeeExp) {
        const node = cc.instantiate(this.employeeNode);
        this.EmloyeeOnSceneMap.set(data.getUniqueId(), node);
        this.EmployeeWalkArea.addChild(node);
        node.getComponent(EmployeeOnScene).init(data.getId(), this.CaveNodes);
    }

    addEmployeeOnScene(data: EmployeeEntity) {
        const node = cc.instantiate(this.employeeNode);
        this.EmloyeeOnSceneMap.set(data.uniqueId, node);
        this.EmployeeWalkArea.addChild(node);
        node.getComponent(EmployeeOnScene).init(data.id, this.CaveNodes);
    }

    @message(EventName.showEmployeeOnScene)
    showEmployeeOnScene() {
        this.EmployeeWalkArea.opacity = Global.s_instance.getSetting().EmployeeOnScene ? 255 : 0;
    }

    @message(EventName.hideEmployeeOnScene)
    hideEmployeeOnScene() {
        this.EmployeeWalkArea.opacity = 0;
    }

}
