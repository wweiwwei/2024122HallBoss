import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceFacilityAttrTbl extends ConfigBase{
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
	/**升级可领取材料数量*/
	public UpgradeReward :number[]=[];
	/**属性加成*/
	public Attribute :string[]=[];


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
				this.UpgradeReward.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Attribute.push(ss[i]);
			}
		}
	}


	public create():RaceFacilityAttrTbl
	{
		return new RaceFacilityAttrTbl();
	}
}