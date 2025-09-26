import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleAddMarkTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public tip :string;
	/**目标*/
	public target :string;
	/**标记效果触发事件*/
	public triggerEvent :string[]=[];
	/**标记效果触发条件*/
	public triggerPredicate :string;
	/**标记效果目标*/
	public effectTarget :string;
	/**标记效果*/
	public skillEffect :string[]=[];
	/**过期方式*/
	public expireType :string;
	/**过期事件目标*/
	public expireEventTarget :string;
	/**过期事件类型*/
	public expireEvent :string;
	/**过期回合数*/
	public expireRound :number;
	/**免疫驱散*/
	public dispelImmune :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.tip=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.target=strs[2];
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.triggerEvent.push(ss[i]);
			}
		}
		
		if(str[4]!=null)
		{
			this.triggerPredicate=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.effectTarget=strs[5];
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.skillEffect.push(ss[i]);
			}
		}
		
		if(str[7]!=null)
		{
			this.expireType=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.expireEventTarget=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.expireEvent=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.expireRound=parseInt(strs[10]);
		}
		
		if(str[11]!=null)
		{
			this.dispelImmune=parseInt(strs[11]);
		}
	}


	public create():BattleAddMarkTbl
	{
		return new BattleAddMarkTbl();
	}
}