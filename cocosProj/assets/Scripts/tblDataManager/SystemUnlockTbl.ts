import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SystemUnlockTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**功能*/
	public type :string[]=[];
	/**功能*/
	public text1 :string[]=[];
	/**解锁任务ID*/
	public MissionId :number[]=[];
	/**是否展示*/
	public isShow :number;
	/**副标题*/
	public Title :string;
	/**副标题*/
	public text2 :string;
	/**节点*/
	public Node :string;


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
				this.type.push(ss[i]);
			}
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text1.push(ss[i]);
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MissionId.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.isShow=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Title=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.text2=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.Node=strs[7];
		}
	}


	public create():SystemUnlockTbl
	{
		return new SystemUnlockTbl();
	}
}