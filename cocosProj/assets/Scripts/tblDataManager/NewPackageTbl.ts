import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class NewPackageTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**礼包名称*/
	public packName :string;
	/**礼包名称*/
	public text :string;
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
	/**旧ID*/
	public id2 :number;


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
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.packageId=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.compatibleMark=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.showType=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.img=strs[7];
		}
		
		if(str[8]!=null)
		{
			this.id2=parseInt(strs[8]);
		}
	}


	public create():NewPackageTbl
	{
		return new NewPackageTbl();
	}
}