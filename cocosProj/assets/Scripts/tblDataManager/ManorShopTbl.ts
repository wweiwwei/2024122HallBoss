import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ManorShopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**商品*/
	public item :number[]=[];
	/**每日可兑换次数*/
	public limit :number;
	/**单价*/
	public price :number[]=[];
	/**称号限制*/
	public lvCondition :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.item.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.limit=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.price.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.lvCondition=parseInt(strs[4]);
		}
	}


	public create():ManorShopTbl
	{
		return new ManorShopTbl();
	}
}