import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceChallengeRankingTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**排名*/
	public Ranking :number;
	/**积分*/
	public Point :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Ranking=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Point=parseInt(strs[2]);
		}
	}


	public create():RaceChallengeRankingTbl
	{
		return new RaceChallengeRankingTbl();
	}
}