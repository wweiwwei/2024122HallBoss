import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class VideoRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**奖励*/
	public Reward :number[]=[];
	/**员工*/
	public Employee :number;
	/**视频次数*/
	public Video :number;
	/**积分*/
	public Point :number;
	/**礼包图标*/
	public PackImg :string;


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
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.Employee=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Video=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Point=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.PackImg=strs[5];
		}
	}


	public create():VideoRewardTbl
	{
		return new VideoRewardTbl();
	}
}