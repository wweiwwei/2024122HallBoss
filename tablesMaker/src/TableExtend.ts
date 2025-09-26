export const TableExtend: {
    name: string,
    fields: { [field: string]: string },
    childClass: string[],
}[] = [
        {
            name: "BaseMonster",
            fields: {
                "id": "int",
                "name": "string",
                "img": "string",
                "attack": "int",
                "negotiation": "int",
                "quality": "int",
                "hit": "int",
                "agility": "int",
                "crit": "int",
                "crit_immune": "int",
                "damage_enforce": "int",
                "defend": "int",
                "crit_damage": "int",
                "cirt_resistance": "int",
                "skills": "int[]"
            },
            childClass: [
                "Monster",
            ],
        },
        {
            name: "BaseMission",
            fields: {
                "id": "int",
                "demandType": "int",
                "targetId": "int",
                "require": "int",
                "extraRequire": "int[]",
                "description": "string",
            },
            childClass: [
                "Mission",
                "AchievementMission",
                "SubAchievementMission",
                "DailyMission",
                "NewYearMission",
                "NewbieTask",
                "NewPlayerSevenDayMission",
                "BanquetTask",
            ],
        },
    ]