import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class FacilityAttrTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**设施ID*/
	public FacilityId :number;
	/**设施类型*/
	public Type :number;
	/**升级需要金币*/
	public UpgradeCoin :number[]=[];
	/**升级需要钻石*/
	public UpgradeDiamond :number[]=[];
	/**升级所需材料*/
	public UpgradeMaterial :number[]=[];
	/**升级所需材料数量*/
	public UpgradeCount :number[]=[];
	/**升级可领取材料数量*/
	public UpgradeReward :number[]=[];
	/**升级条件*/
	public Condition :number[]=[];
	/**娱乐设施减少秒数*/
	public PowerRecover :number[]=[];
	/**属性加成*/
	public Attribute :string[]=[];
	/**视频材料数量*/
	public VedioCount :string[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.FacilityId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Type=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UpgradeCoin.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UpgradeDiamond.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UpgradeMaterial.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UpgradeCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.UpgradeReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Condition.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			
			var ss :string[] = strs[9].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.PowerRecover.push(parseInt(ss[i]));
			}
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Attribute.push(ss[i]);
			}
		}
		
		if(str[11]!=null)
		{
			
			var ss :string[] = strs[11].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.VedioCount.push(ss[i]);
			}
		}
	}


	public create():FacilityAttrTbl
	{
		return new FacilityAttrTbl();
	}
}