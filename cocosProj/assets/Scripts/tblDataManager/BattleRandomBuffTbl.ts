import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleRandomBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public tip :string;
	/**目标*/
	public target :string;
	/**独立判定概率*/
	public probalility :number;
	/**过期方式*/
	public expireType :string;
	/**过期事件目标*/
	public expireEventTarget :string;
	/**过期事件类型*/
	public expireEvent :string;
	/**过期回合数*/
	public expireRound :number;
	/**最大叠加层数*/
	public maxLayer :number;
	/**免疫驱散*/
	public dispelImmune :number;
	/**buff池*/
	public buff :string[]=[];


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
			this.probalility=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.expireType=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.expireEventTarget=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.expireEvent=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.expireRound=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.maxLayer=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.dispelImmune=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buff.push(ss[i]);
			}
		}
	}


	public create():BattleRandomBuffTbl
	{
		return new BattleRandomBuffTbl();
	}
}