import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class TalentEffectTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**技能代号*/
	public skillCode :string;
	/**技能等级*/
	public buffLevel :number;
	/**技能*/
	public bufftype :number;
	/**技能描述*/
	public buffDes :string;
	/**技能描述*/
	public text :string;
	/**加成数值*/
	public buffVal :number;
	/**消耗点数*/
	public buffCost :number;
	/**消耗金币*/
	public CoinCost :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.skillCode=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.buffLevel=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.bufftype=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.buffDes=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.buffVal=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.buffCost=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.CoinCost=parseInt(strs[8]);
		}
	}


	public create():TalentEffectTbl
	{
		return new TalentEffectTbl();
	}
}