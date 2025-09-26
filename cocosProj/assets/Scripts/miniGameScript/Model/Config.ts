class Config {
    static ALL_CONF = {
        "ISGM": true,
        "isVideo": true,
        "IsInterMust": true,
        "ComboTime": 3,
        "vedioCloseTime": 2,
        "challengeMaxTime": 20,
        "challengeTime": [3, 6, 6, 5],
        "clickNum": 8,
        "AWARD_CONF": [
            { "id": 101, "have": [0, 3000], "box_1": [1000, 0], "box_2": [1000, 0], "box_3": [1000, 0], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [1000, 100] },
            { "id": 102, "have": [3000, 4000], "box_1": [1000, 200], "box_2": [1000, 0], "box_3": [1000, 0], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [1000, 300] },
            { "id": 103, "have": [4000, 5000], "box_1": [1000, 500], "box_2": [1000, 200], "box_3": [1000, 0], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [1000, 500] },
            { "id": 104, "have": [5000, 6000], "box_1": [1000, 500], "box_2": [1000, 300], "box_3": [1000, 100], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [1000, 500] },
            { "id": 105, "have": [6000, 7000], "box_1": [600, 800], "box_2": [600, 300], "box_3": [600, 300], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [500, 500] },
            { "id": 106, "have": [7000, 8000], "box_1": [600, 1000], "box_2": [400, 1000], "box_3": [200, 1000], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [300, 1000] },
            { "id": 107, "have": [8000, 9000], "box_1": [500, 1000], "box_2": [300, 1000], "box_3": [100, 1000], "box_4": [1000, 0], "game_box_1": [1000, 0], "game_box_2": [200, 1000] },
            { "id": 108, "have": [9000, 9500], "box_1": [300, 1000], "box_2": [100, 1000], "box_3": [100, 1000], "box_4": [1000, 0], "game_box_1": [1000, 100], "game_box_2": [100, 1000] },
            { "id": 109, "have": [9500, 10000], "box_1": [100, 1000], "box_2": [100, 1000], "box_3": [100, 1000], "box_4": [1000, 0], "game_box_1": [1000, 300], "game_box_2": [0, 1000] }
        ],
        "addGold": 100,
        "CLICK_CONF": [
            { "id": 1, "name": "dia_max", "weight": 5000 },
            { "id": 2, "name": "coin_free", "weight": 3000 },
            { "id": 3, "name": "coin_max", "weight": 2000 }
        ],
        "barTime": 100,
        "barPlusTime": 90,
        "barAddTime": 30
    }
}
window['Config'] = Config;
