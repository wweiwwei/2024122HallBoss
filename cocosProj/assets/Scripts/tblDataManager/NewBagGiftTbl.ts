import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewBagGiftTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**礼包名称*/
	public packName :string;
	/**礼包名称*/
	public text :string;
	/**解锁条件*/
	public unlock :number;
	/**奖励物品*/
	public reward :number[]=[];
	/**充值Id*/
	public packageId :number;
	/**兼容标记*/
	public compatibleMark :string;
	/**主图显示类型*/
	public showType :number;
	/**图片资源*/
	public img :string;
	/**礼包详情*/
	public showDescribes :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.packName=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.unlock=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.packageId=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.compatibleMark=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.showType=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.img=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.showDescribes=strs[9];
		}
	}


	public create():NewBagGiftTbl
	{
		return new NewBagGiftTbl();
	}
}