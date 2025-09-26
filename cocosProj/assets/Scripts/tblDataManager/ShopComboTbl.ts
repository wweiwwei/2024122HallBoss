import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ShopComboTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**名称*/
	public Name :string;
	/**套餐类型*/
	public Type :number;
	/**升级需要达到的累计经验值*/
	public Upgrade :number[]=[];
	/**解锁需要奖杯数*/
	public UnLock :number;
	/**每级套餐效果*/
	public Buff :number[]=[];
	/**描述*/
	public Description :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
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
				this.Upgrade.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.UnLock=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Buff.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.Description=strs[6];
		}
	}


	public create():ShopComboTbl
	{
		return new ShopComboTbl();
	}
}