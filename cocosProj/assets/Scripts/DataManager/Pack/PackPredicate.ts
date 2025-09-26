import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import { NewPackageTbl } from "../../tblDataManager/NewPackageTbl";
import ChallengePassManager from "../ChallengePassManager";
import EmployeeManager from "../EmployeeManager";
import FacilityManager from "../FacilityManager";
import GameDataManager from "../GameDataManager";
import MineManager from "../MineManager";
import PlayerManager from "../PlayerManager"
import PropertyManager from "../PropertyManager";
import ChargeManager from "./ChargeManager";

const funcs = {
    LevelMoreThanOrEqual: (level: number) => {
        return () => {
            return PlayerManager.s_instance.getLevel() >= level;
        }
    },
    GoldCardMoreThanOrEqual: (count: number) => {
        return () => {
            return EmployeeManager.s_instance.getGoldCardCount() >= count;
        }
    },
    LevelEqual: (level: number) => {
        return () => {
            return PlayerManager.s_instance.getLevel() === level;
        }
    },
    MinePackCheck: (mineConfig: {
        range: number[];
        interval: number;
        chance: number;
    }[]) => {
        return () => {
            const floor = MineManager.s_instance.getMineData().currentFloor;
            const CurrentConfig = mineConfig.filter((config) => floor >= config.range[0] && floor <= config.range[1])[0]
            if (floor % CurrentConfig.interval !== 0) return false;
            if (!ProbabilityTool.isHappend(CurrentConfig.chance)) return false;
            return true;
        }
    },
    SkillPackCheck: ([min, max]: [number, number]) => {
        return () => {
            const skillReset = PropertyManager.s_instance.get("SkillResetPackInfo");
            const data = PropertyManager.s_instance.get("TimePacks");
            if (skillReset.accTime >= skillReset.nextPackTime) {
                skillReset.nextPackTime += ProbabilityTool.getRandomInt(min, max);
                PropertyManager.s_instance.set("TimePacks", data);
                PropertyManager.s_instance.set("SkillResetPackInfo", skillReset);
                return true;
            }
            return false;
        }
    },
    ChallengePassCheck: (chapter: number) => {
        return () => {
            const ChallengeTbl = ChallengePassManager.s_instance.getCurBattleMap();
            return ChallengeTbl.Chapter > chapter && ChallengeTbl.Name.split("-")[1] == "1";
        }
    },
    GoldCardLackMoreThanOrEqual: (count: number) => {
        return () => {
            const capacity = FacilityManager.s_instance.getDormitoryCapacity();
            const goldCard = EmployeeManager.s_instance.getGoldCardCount();
            return capacity - goldCard >= count;
        }
    },
    AverageBreakLessThan: (breakLevel: number) => {
        return () => {
            const capacity = FacilityManager.s_instance.getDormitoryCapacity();
            const employeeList = EmployeeManager.s_instance.getEmployeeList()
                .sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
                .slice(0, capacity);
            const averageBreak = employeeList
                .map(exp => exp.breakLevel - 1)
                .reduce((a, b) => a + b) / employeeList.length;
            return averageBreak < breakLevel;
        }
    },
    SSEmployeeAverageStarLessThan: (star: number) => {
        return () => {
            const SSEmployeeList = EmployeeManager.s_instance.getEmployeeList()
                .filter(exp => exp.getEmployeeTbl().Quality === 4);
            if (SSEmployeeList.length > 0) {
                const averageStar = SSEmployeeList.map(exp => exp.getStar()).reduce((a, b) => a + b) / SSEmployeeList.length;
                return averageStar < star;
            }
            return false;
        }
    },
    AccLoginEqual: (day: number) => {
        return () => {
            const dailyLogin = PropertyManager.s_instance.get("dailyLogin");
            return dailyLogin.day === day;
        }
    },
    MaxFacilityLevelEqual: (lv: number) => {
        return () => {
            const maxLv = FacilityManager.s_instance.getCurrentMaxFacilityLv();
            return maxLv === lv;
        }
    },

    GetFirstDepositEmployeeEqual: (level: number) => {
        return false
        return () => {
            const maxLv = PlayerManager.s_instance.getData().GetFirstDepositEmployeeLevel;
            return maxLv === level;
        }
    },

    BuyEmployeeEqual: (level: number) => {
        return false
        return () => {
            const maxLv = PlayerManager.s_instance.getData().BuyEmployeeLevel;
            return maxLv === level;
        }
    },

    BuyNurse(level: number) {
        return () => {
            const maxLv = PlayerManager.s_instance.getData().BuyNurse;
            if (maxLv === level) {
                return maxLv === level;
            }
        }
    },
    BuySnowman(level: number) {
        return () => {
            const maxLv = PlayerManager.s_instance.getData().BuySnowman;
            if (maxLv === level) {
                return maxLv === level;
            }
        }
    },
    BuyWukong(level: number) {
        return () => {
            const maxLv = PlayerManager.s_instance.getData().BuyWukong;
            if (maxLv === level) {
                return maxLv === level;
            }
        }
    },
    BuyToad(level: number) {
        return () => {
            const maxLv = PlayerManager.s_instance.getData().BuyToad;
            if (maxLv === level) {
                return maxLv === level;
            }
        }
    },

    GetFirstCharge(level: number) {
        return () => {
            const maxLv = PlayerManager.s_instance.getData().GetFirstCharge;
            return maxLv === level;
        }
    }
};

const getPredicate: (strs: string[]) => () => boolean = (strs: string[]) => {
    // Logger.inform("礼包推送参数", JSON.parse(strs[1]))
    return funcs[strs[0]](JSON.parse(strs[1]));
};

export default { getPredicate };