import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SceneDialogueTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**权重*/
	public weight :number;
	/**类型*/
	public type :number;
	/**问题*/
	public question :string;
	/**答案*/
	public answers :string[]=[];
	/**跳转*/
	public goto :number[]=[];
	/**奖励物品id*/
	public rewardId :number[]=[];
	/**奖励物品数量*/
	public rewardCount :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.weight=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.type=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.question=strs[3];
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.answers.push(ss[i]);
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.goto.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewardId.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.rewardCount.push(parseInt(ss[i]));
			}
		}
	}


	public create():SceneDialogueTbl
	{
		return new SceneDialogueTbl();
	}
}