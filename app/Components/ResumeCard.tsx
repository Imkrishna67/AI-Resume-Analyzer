import { Link } from "react-router";
import ScoreCircle from "~/Components/ScoreCircle";

// "Resume" naam change karke "IResume" kar diya taaki clash na ho
interface IResume {
    id: string | number;
    companyName?: string; // "?" ka matlab hai ye undefined bhi ho sakta hai
    jobTitle?: string;
    feedback: {
        overallScore: number;
    };
    imagePath: string;
}

const ResumeCard = ({ resume }: { resume: IResume }) => {
    // Default values de di hain taaki agar data missing ho toh crash na kare
    const {
        id,
        companyName = "Unknown Company",
        jobTitle = "No Title",
        feedback,
        imagePath
    } = resume;

    // Path fix logic: resume-1 -> resume_01
    let cleanPath = imagePath.replace('resume-', 'resume_0');

    const finalSrc = cleanPath.startsWith('/')
        ? cleanPath
        : `/images/${cleanPath}`;

    return (
        <Link to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000 block">
            <div className="resume-card-header flex justify-between items-start mb-4">
                <div className="flex flex-col gap-2">
                    <h2 className="!text-black font-bold break-words text-xl">{companyName}</h2>
                    <h3 className="text-lg break-words text-gray-500">{jobTitle}</h3>
                </div>
                <div className="flex-shrink-0">
                    <ScoreCircle score={feedback.overallScore} />
                </div>
            </div>

            <div className="gradient-border animate-in fade-in duration-1000 rounded-xl overflow-hidden border border-gray-100">
                <div className="w-full h-full bg-gray-50">
                    <img
                        src={finalSrc}
                        alt={`${companyName} resume`}
                        className="w-full h-[350px] max-sm:h-[200px] object-cover object-top"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x500?text=Resume+Preview";
                        }}
                    />
                </div>
            </div>
        </Link>
    );
};

export default ResumeCard;