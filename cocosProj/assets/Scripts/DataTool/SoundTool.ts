import GameDataManager from "../DataManager/GameDataManager";

export default class SoundTool {
    static effectSound: number = -1;
    static bgmSound: number = -1;

    public static playEffect(path: string, vol: number = 1) {
        if (!GameDataManager.s_instance.getEffectSwitch()) return;
        GAssets.load(`resources/Sounds/${path}`, cc.AudioClip, (err, sound: cc.AudioClip) => {
            if (err == null) {
                this.effectSound = cc.audioEngine.play(sound, false, vol);
            } else {
                console.log(err);
            }
        })
    }

    public static playMusic(path: string, loop: boolean = false, vol: number = 1) {
        if (!GameDataManager.s_instance.getMusicSwitch()) return;
        GAssets.load(`resources/Sounds/${path}`, cc.AudioClip, (err, sound: cc.AudioClip) => {
            if (err == null) {
                this.bgmSound = cc.audioEngine.playMusic(sound, loop);
                cc.audioEngine.setMusicVolume(vol);
            } else {
                console.log(err);
            }
        })
    }

    static stopAll() {
        cc.audioEngine.stopAll();
    }

    static stopAllEffects() {
        cc.audioEngine.stopAllEffects();
    }

    static pauseMusic() {
        cc.audioEngine.pauseMusic();
    }

    static resumeMusic() {
        cc.audioEngine.resumeMusic();
    }

    static stopMusic() {
        cc.audioEngine.stopMusic();
    }

    static setMute(flag: boolean) {
        //TO DO
    }
}