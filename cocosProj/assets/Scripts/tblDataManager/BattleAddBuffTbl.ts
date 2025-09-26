import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleAddBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public tip :string;
	/**目标*/
	public target :string;
	/**加成属性*/
	public property :string;
	/**数值（可用公式）*/
	public value :string;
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
			this.property=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.value=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.expireType=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.expireEventTarget=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.expireEvent=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.expireRound=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.maxLayer=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.dispelImmune=parseInt(strs[10]);
		}
	}


	public create():BattleAddBuffTbl
	{
		return new BattleAddBuffTbl();
	}
}