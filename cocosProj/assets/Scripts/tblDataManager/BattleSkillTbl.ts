import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleSkillTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注，本字段游戏逻辑不读取*/
	public Tip :string;
	/**触发事件类型*/
	public triggerEvent :string[]=[];
	/**触发条件*/
	public triggerPredicate :string;
	/**技能目标*/
	public targetSelect :string;
	/**技能效果*/
	public skillEffect :string[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Tip=strs[1];
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.triggerEvent.push(ss[i]);
			}
		}
		
		if(str[3]!=null)
		{
			this.triggerPredicate=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.targetSelect=strs[4];
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.skillEffect.push(ss[i]);
			}
		}
	}


	public create():BattleSkillTbl
	{
		return new BattleSkillTbl();
	}
}