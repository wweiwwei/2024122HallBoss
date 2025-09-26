
export default class SceneDialogueHelper {

    private static _instance:SceneDialogueHelper;

    public static get s_instance():SceneDialogueHelper {
        if(!SceneDialogueHelper._instance) {
            SceneDialogueHelper._instance = new SceneDialogueHelper();
        }
        return SceneDialogueHelper._instance;
    }

}
