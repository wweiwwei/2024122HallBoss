import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ActivityGatherFreeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**活动代码*/
	public ActivityCode :number;
	/**金币*/
	public Coin :number;
	/**钻石*/
	public Diamond :number;
	/**材料*/
	public Material :number[]=[];
	/**消耗活动材料数量*/
	public PriceLabel :string;
	/**礼包名字*/
	public name :string;
	/**礼包名字*/
	public text :string;
	/**限购次数*/
	public originPrice :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.ActivityCode=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Coin=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Diamond=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Material.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.PriceLabel=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.name=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.text=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.originPrice=parseInt(strs[8]);
		}
	}


	public create():ActivityGatherFreeTbl
	{
		return new ActivityGatherFreeTbl();
	}
}